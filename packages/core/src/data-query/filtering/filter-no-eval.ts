import { getter } from "../accessor";
import { Predicate } from "../common.interfaces";
import { isBlank, isDate, isFunction, isNumeric,isPresent, isString } from "../utils";
import { CompositeFilterDescriptor, FilterDescriptor, isCompositeFilterDescriptor } from "./filter-descriptor.interface";

const logic = {
  "or": {
    concat: (acc, fn) => a => acc(a) || fn(a),
    identity: () => false
  },
  "and": {
    concat: (acc, fn) => a => acc(a) && fn(a),
    identity: () => true
  }
};

const operatorsMap = {
  contains: (a, b) => (a || "").indexOf(b) >= 0,
  doesnotcontain: (a, b) => (a || "").indexOf(b) === -1,
  doesnotendwith: (a, b) => (a || "").indexOf(b, (a || "").length - (b || "").length) < 0,
  doesnotstartwith: (a: string, b: string): boolean => (a || "").lastIndexOf(b, 0) === -1,
  endswith: (a: string, b: string): boolean => (a || "").indexOf(b, (a || "").length - (b || "").length) >= 0,
  eq: (a, b) => a === b,
  gt: <T>(a: T, b: T): boolean => a > b,
  gte: <T>(a: T, b: T): boolean => a >= b,
  isempty: (a: any) => a === "",
  isnotempty: (a: any) => a !== "",
  isnotnull: (a: any) => isPresent(a),
  isnull: (a: any) => isBlank(a),
  lt: <T>(a: T, b: T): boolean => a < b,
  lte: <T>(a: T, b: T): boolean => a <= b,
  neq: <T>(a: T, b: T): boolean => a != b, // tslint:disable-line:triple-equals
  startswith: (a: string, b: string): boolean => (a || "").lastIndexOf(b, 0) === 0
};

const dateRegExp = /^\/Date\((.*?)\)\/$/;

const convertValue = (value, ignoreCase) => {
  if (value != null && isString(value)) {
    const date = dateRegExp.exec(value);
    if (date) {
      return new Date(+date[1]).getTime();
    } else if (ignoreCase) {
      return value.toLowerCase();
    }
  } else if (value != null && isDate(value)) {
    return value.getTime();
  }
  return value;
};


const typedGetter = (prop, value, ignoreCase) => {
  if (!isPresent(value)) {
    return prop;
  }

  let acc = prop;

  if (isString(value)) {
    const date = dateRegExp.exec(value);
    if (date) {
      value = new Date(+date[1]);
    } else {
      acc = a => {
        const x = prop(a);
        if (typeof x === "string" && ignoreCase) {
          return x.toLowerCase();
        } else {
          return isNumeric(x) ? x + "" : x;
        }
      };
    }
  }

  if (isDate(value)) {
    return a => {
      const x = acc(a);
      return isDate(x) ? x.getTime() : x;
    };
  }
  return acc;
};

const transformFilter = ({ field, ignoreCase, value, operator }: FilterDescriptor): Predicate => {
  field = !isPresent(field) ? a => a : field;

  ignoreCase = isPresent(ignoreCase) ? ignoreCase : true;

  const itemProp = typedGetter(
    isFunction(field) ? field : getter(<string>field, true),
    value,
    ignoreCase
  );

  value = convertValue(value, ignoreCase);

  const op = isFunction(operator) ? operator : operatorsMap[<string>operator];

  return a => op(itemProp(a), value, ignoreCase);
};

/**
 * @hidden
 */
export const transformCompositeFilter = (filter: CompositeFilterDescriptor): Predicate => {
  const combiner = logic[filter.logic];
  return filter.filters
    .filter(isPresent)
    .map(x => isCompositeFilterDescriptor(x) ? transformCompositeFilter(x) : transformFilter(x))
    .reduce(combiner.concat, combiner.identity);
};
