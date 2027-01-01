import { DynamicFormItem } from '@/shared/types/application/type';
import { createStandardApplicationFormatter } from './formatter/createStandardApplicationFormatter';
import { createTraineeApplicationFormatter } from './formatter/createTraineeApplicationFormatter';

export const getFormatter = (
  userType: 'STANDARD' | 'TRAINEE',
  dynamicFormItems: DynamicFormItem[],
) =>
  userType === 'TRAINEE'
    ? createTraineeApplicationFormatter(dynamicFormItems)
    : createStandardApplicationFormatter(dynamicFormItems);
