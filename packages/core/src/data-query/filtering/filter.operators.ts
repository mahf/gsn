import { isArray,isPresent, isString } from "../utils";
import { CompositeFilterDescriptor, FilterDescriptor, isCompositeFilterDescriptor } from "./filter-descriptor.interface";

const operatorMap = (key) => ({
  "!=": "neq",
  "<": "lt",
  "<=": "lte",
  "==": "eq",
  ">": "gt",
  ">=": "gte",
  equal: "eq",
  equals: "eq",
  equalto: "eq",
  ge: "gte",
  greater: "gt",
  greaterthan: "gt",
  greaterthanequal: "gte",
  isempty: "isempty",
  isequalto: "eq",
  isgreaterthan: "gt",
  isgreaterthanorequalto: "gte",
  islessthan: "lt",
  islessthanorequalto: "lte",
  isnotempty: "isnotempty",
  isnotequalto: "neq",
  isnull: "isnull",
  le: "lte",
  less: "lt",
  lessthan: "lt",
  lessthanequal: "lte",
  ne: "neq",
  notequal: "neq",
  notequals: "neq",
  notequalto: "neq",
  notsubstringof: "doesnotcontain"
}[key.toLowerCase()] || key);

const normalizeOperator = (descriptor: CompositeFilterDescriptor) => {
  if (descriptor.filters) {
    descriptor.filters = descriptor.filters.map(filter => {
      const result: any = Object.assign({}, filter);
      if (!isCompositeFilterDescriptor(filter) && isString(filter.operator)) {
        result.operator = operatorMap(filter.operator);
      }
      if (isCompositeFilterDescriptor(filter)) {
        normalizeOperator(result);
      }

      return result;
    });
  }
};

const normalizeDescriptor = (descriptor): CompositeFilterDescriptor => {
  if (!isCompositeFilterDescriptor(descriptor)) {
    return {
      filters: isArray(descriptor) ? descriptor : [descriptor],
      logic: "and"
    };
  }
  return Object.assign({}, descriptor);
};

// tslint:disable:max-line-length
/**
 * Converts a [FilterDescriptor]({% slug api_kendo-data-query_filterdescriptor %}) into a [CompositeFilterDescriptor]({% slug api_kendo-data-query_compositefilterdescriptor %}). If a `CompositeFilterDescriptor` is passed, no modifications will be made.
 *
 * @param {CompositeFilterDescriptor | FilterDescriptor} descriptor - The descriptor that will be normalized.
 * @returns {CompositeFilterDescriptor} - The normalized descriptor.
 */
// tslint:enable:max-line-length
export const normalizeFilters = (descriptor: CompositeFilterDescriptor | FilterDescriptor): CompositeFilterDescriptor => {
  if (isPresent(descriptor)) {
    descriptor = normalizeDescriptor(descriptor);
    normalizeOperator(<CompositeFilterDescriptor>descriptor);
  }
  return <CompositeFilterDescriptor>descriptor;
};
