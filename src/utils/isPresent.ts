import isNil from 'lodash.isnil';
import isEmpty from 'lodash.isempty';

const isUndefined = (data: unknown) => data === undefined;

const isPresent = (data: unknown) => !isEmpty(data) && !isNil(data) && !isUndefined(data);

export default isPresent;