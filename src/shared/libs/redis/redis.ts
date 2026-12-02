import Redis from 'ioredis';

const createRedis = () => {
  // Redis 가 응답하지 않아도 토큰 재발급이 오래 멈추지 않도록 빨리 실패하게 한다.
  // 첫 명령을 보낼 때 연결해, 빌드나 Redis 를 쓰지 않는 요청에서 연결을 열지 않는다
  const client = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
    lazyConnect: true,
    connectTimeout: 2_000,
    commandTimeout: 2_000,
    maxRetriesPerRequest: 1,
  });

  // 처리기가 없으면 재연결할 때마다 Unhandled error event 가 찍힌다. 끊길 때 한 번만 알린다
  let warned = false;
  client.on('error', (error: NodeJS.ErrnoException) => {
    if (warned) return;
    warned = true;
    console.warn(
      `[redis] 연결 실패(${error.code ?? error.message}). 토큰 재발급은 서버 프로세스 안에서만 묶어 처리합니다.`,
    );
  });
  client.on('ready', () => {
    warned = false;
  });

  return client;
};

// dev 에서 다른 라우트를 컴파일하면 모듈이 다시 실행돼 연결과 처리기가 또 생기므로 globalThis 에 둔다
const globalStore = globalThis as typeof globalThis & { redisClient?: Redis };
export const redis = (globalStore.redisClient ??= createRedis());
