import { createHash, randomUUID } from 'crypto';
import { redis } from '@/shared/libs/redis/redis';
import { setAuthCookies } from '../cookie/setAuthCookies';
import {
  REFRESH_TIMEOUT_MS,
  RefreshUnavailableError,
  refreshAccessToken,
} from './refreshAccessToken';
import { RefreshTokenResult } from './type';

// 재발급 요청이 끝나기 전에 락이 풀리면 이미 무효가 된 refresh token 으로 다시 재발급하게 된다.
// 그래서 락 TTL > 재발급 timeout, 기다리는 쪽은 재발급 timeout 보다 조금 더 기다린다
const LOCK_TTL_MS = REFRESH_TIMEOUT_MS * 2;
const WAIT_MS = REFRESH_TIMEOUT_MS + 2_000;
const POLL_INTERVAL_MS = 100;
// 같은 refresh token 으로 조금 늦게 들어온 요청도 새 토큰을 받도록 결과를 잠깐 둔다
const RESULT_TTL_SEC = 10;

// 내 락일 때만 지운다. TTL 이 지나 다른 요청이 잡은 락을 지우지 않기 위해서다
const RELEASE_SCRIPT = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const readResult = async (key: string): Promise<RefreshTokenResult | null> => {
  const [accessToken, refreshToken, accessTokenExpires, refreshTokenExpires] =
    await redis.hmget(
      key,
      'accessToken',
      'refreshToken',
      'accessTokenExpires',
      'refreshTokenExpires',
    );
  if (!accessToken || !refreshToken) return null;
  return {
    accessToken,
    refreshToken,
    ...(accessTokenExpires && { accessTokenExpires }),
    ...(refreshTokenExpires && { refreshTokenExpires }),
  };
};

// 다른 요청이 받아 둔 결과를 쓸 때도 이 응답에 새 토큰 쿠키를 싣는다.
// 싣지 않으면 이 요청이 가진 이전 refresh token 이 쿠키에 남아 다음 재발급이 실패한다
const applyCookies = (result: RefreshTokenResult): RefreshTokenResult => {
  const { accessTokenExpires, refreshTokenExpires, ...tokens } = result;
  setAuthCookies({
    ...tokens,
    accessTokenExpires: accessTokenExpires
      ? new Date(accessTokenExpires)
      : undefined,
    refreshTokenExpires: refreshTokenExpires
      ? new Date(refreshTokenExpires)
      : undefined,
  });
  return result;
};

// 다른 요청이 재발급 중이면 결과를 기다린다. 락이 사라졌는데 결과가 없으면 재발급이 실패한 것이라 재시도하게 한다
const waitForResult = async (
  resultKey: string,
  lockKey: string,
): Promise<RefreshTokenResult> => {
  const start = Date.now();
  try {
    while (Date.now() - start < WAIT_MS) {
      const result = await readResult(resultKey);
      if (result) return applyCookies(result);
      if (!(await redis.exists(lockKey))) {
        const last = await readResult(resultKey);
        if (last) return applyCookies(last);
        break;
      }
      await sleep(POLL_INTERVAL_MS);
    }
  } catch {
    // 기다리는 중 Redis 를 못 쓰게 되면 재발급 결과를 알 수 없다
  }
  throw new RefreshUnavailableError();
};

// Redis 를 못 쓸 때의 대체 경로. 같은 서버 프로세스 안에서만 같은 토큰의 재발급을 묶고, 끝난 결과도 잠깐 둔다.
// dev 에서 다른 라우트를 컴파일하면 모듈이 다시 실행돼 Map 이 비므로 globalThis 에 둔다
const globalStore = globalThis as typeof globalThis & {
  localRefreshes?: Map<string, Promise<RefreshTokenResult | null>>;
};
const localRefreshes = (globalStore.localRefreshes ??= new Map());

const refreshLocally = async (
  id: string,
  refreshToken: string,
): Promise<RefreshTokenResult | null> => {
  const existing = localRefreshes.get(id);
  if (existing) {
    const result = await existing;
    return result && applyCookies(result);
  }

  const request = refreshAccessToken(refreshToken);
  localRefreshes.set(id, request);
  // 무효 토큰(null)은 다시 보내도 401 이라 성공 결과처럼 잠깐 두고, 일시 장애(reject)는 바로 지워 다시 시도하게 한다
  request.then(
    () => setTimeout(() => localRefreshes.delete(id), RESULT_TTL_SEC * 1000),
    () => localRefreshes.delete(id),
  );
  return request;
};

/**
 * 같은 refresh token 으로 동시에 들어온 재발급을 한 번만 서버에 보낸다.
 * 서버는 재발급하면 이전 refresh token 을 무효로 하므로, 두 번 보내면 두 번째가 실패한다.
 */
export async function performTokenRefresh(
  refreshToken: string,
): Promise<RefreshTokenResult | null> {
  // Redis 키·로그에 토큰 원문을 남기지 않는다
  const id = createHash('sha256').update(refreshToken).digest('hex');
  const lockKey = `lock:refresh:${id}`;
  const resultKey = `rtk:${id}`;
  const owner = randomUUID();

  let acquired: boolean;
  try {
    const cached = await readResult(resultKey);
    if (cached) return applyCookies(cached);
    acquired =
      (await redis.set(lockKey, owner, 'PX', LOCK_TTL_MS, 'NX')) === 'OK';
  } catch {
    // Redis 장애로 로그아웃되지 않도록 이 프로세스 안에서만 묶어 재발급한다
    return refreshLocally(id, refreshToken);
  }

  if (!acquired) return waitForResult(resultKey, lockKey);

  try {
    const result = await refreshAccessToken(refreshToken);
    if (result) {
      await redis
        .multi()
        .hset(
          resultKey,
          Object.fromEntries(
            Object.entries(result).filter(([, value]) => value !== undefined),
          ),
        )
        .expire(resultKey, RESULT_TTL_SEC)
        .exec()
        .catch(() => undefined);
    }
    return result;
  } finally {
    await redis.eval(RELEASE_SCRIPT, 1, lockKey, owner).catch(() => undefined);
  }
}
