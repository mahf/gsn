import { getter } from "./accessor";
import { Predicate } from "./common.interfaces";
import { DataResult } from "./data-result.interface";
import { normalizeFilters } from "./filtering/filter.operators";
import { CompositeFilterDescriptor } from "./filtering/filter-descriptor.interface";
import { compileFilter } from "./filtering/filter-expression.factory";
import { compose } from "./funcs";
import { groupBy, normalizeGroups } from "./grouping/group.operators";
import { SortDescriptor } from "./sort-descriptor";
import { sort } from "./sorting/sort";
import { composeSortDescriptors } from "./sorting/sort-array.operator";
import { State } from "./state";
import { concat,exec, filter, skip, take } from "./transducers";
import { isPresent, isString } from "./utils";

/**
 * Orders the specified array according to the provided sort descriptors.
 *
 * @param {T[]} data - The data to be sorted.
 * @param {SortDescriptor[]} descriptors - The descriptors by which the data will be sorted.
 * @returns {T[]} - The sorted data.
 *
 * @example
 * ```ts
 * import { orderBy } from '@progress/kendo-data-query';
 *
 * const data = [
 *     { name: "Pork", category: "Food", subcategory: "Meat" },
 *     { name: "Pepper", category: "Food", subcategory: "Vegetables" },
 *     { name: "Beef", category: "Food", subcategory: "Meat" }
 * ];
 *
 * const result = orderBy(data, [{ field: "name", dir: "asc" }]);
 * ```
 */
export const orderBy = <T>(data: T[], descriptors: SortDescriptor[]): T[] => {
  if (descriptors.some(x => isPresent(x.dir))) {
    data = data.slice(0);
    const comparer = composeSortDescriptors(descriptors);

    sort(data, 0, data.length, comparer);
  }
  return data;
};

type Comparer = <T>(a: T, b: T) => boolean;
const defaultComparer: Comparer = (a, b): boolean => a === b;

const normalizeComparer = (comparer: Comparer | string): Comparer => {
  if (isString(comparer)) {
    const accessor = getter(<string>comparer);
    comparer = (a, b) => accessor(a) === accessor(b);
  }
  return <Comparer>comparer;
};

const _distinct = <T>(data: T[], comparer: Comparer): T[] =>
  data.filter((x, idx, xs) => xs.findIndex(comparer.bind(null, x)) === idx);

/**
 * Reduces the provided array so it contains only unique values.
 *
 * @param {T[]} data - The array that will be reduced.
 * @param {(Comparer | string)} comparer - An optional custom comparer function or the field name that will be used for comparison.
 * @returns {T[]} - The reduced data.
 *
 * @example
 * ```ts
 * import { distinct } from '@progress/kendo-data-query';
 *
 * const data = [
 *     { name: "Pork", category: "Food", subcategory: "Meat" },
 *     { name: "Pepper", category: "Food", subcategory: "Vegetables" },
 *     { name: "Beef", category: "Food", subcategory: "Meat" }
 * ];
 *
 * const result = distinct(data, "subcategory");
 *
 * // output:
 * // result => [
 * //     { name: "Pork", category: "Food", subcategory: "Meat" },
 * //     { name: "Pepper", category: "Food", subcategory: "Vegetables" }
 * // ];
 * ```
 */
export const distinct = <T>(data: T[], comparer: Comparer | string = defaultComparer): T[] =>
  _distinct(data, normalizeComparer(comparer));

/**
 * @hidden
 */
export const count = <T>(data: T[], predicate: Predicate): number => {
  let counter = 0;
  for (let idx = 0, length = data.length; idx < length; idx++) {
    if (predicate(data[idx])) {
      counter++;
    }
  }
  return counter;
};

/**
 * @hidden
 */
export const limit = <T>(data: T[], predicate: Predicate): T[] => {
  if (predicate) {
    return data.filter(predicate);
  }
  return data;
};

/**
 * Applies the specified operation descriptors to the data.
 *
 * @param {T[]} data - The data to be processed.
 * @param {State} state - The operation descriptors that will be applied to the data.
 * @returns {DataResult} - The processed data.
 *
 * @example
 * ```ts
 *
 * const result = process(data, {
 *     skip: 10,
 *     take: 20,
 *     group: [{
 *       field: 'category.categoryName',
 *             aggregates: [
 *                   { aggregate: "sum", field: "unitPrice" },
 *                   { aggregate: "sum", field: "unitsInStock" }
 *             ]
 *       }],
 *     sort: [{ field: 'productName', dir: 'desc' }],
 *     filter: {
 *         logic: "or",
 *         filters: [
 *           { field: "discontinued", operator: "eq", value: true },
 *           { field: "unitPrice", operator: "lt", value: 22 }
 *         ]
 *     }
 * });
 *
 * ```
 */
export const process = <T>(
  data: T[],
  state: State
): DataResult => {
  const {
    skip: skipCount,
    take: takeCount,
    filter: filterDescriptor,
    sort,
    group
  } = state;

  const sortDescriptors = <SortDescriptor[]>[...normalizeGroups(group || []), ...sort || []];

  if (sortDescriptors.length) {
    data = orderBy(data, sortDescriptors);
  }

  const hasFilters = isPresent(filterDescriptor) && filter.length;
  const hasGroups = isPresent(group) && group.length;

  if (!hasFilters && !hasGroups) {
    return {
      data: takeCount ? data.slice(skipCount, skipCount + takeCount) : data,
      total: data.length
    };
  }

  let total;
  const transformers = [];

  let predicate;

  if (hasFilters) {
    predicate = compileFilter(normalizeFilters(<CompositeFilterDescriptor>filterDescriptor));

    total = count(data, predicate);

    transformers.push(filter(predicate));
  } else {
    total = data.length;
  }

  if (isPresent(skipCount) && isPresent(takeCount)) {
    transformers.push(skip(skipCount));
    transformers.push(take(takeCount));
  }

  if (transformers.length) {
    const transform = compose(...transformers);

    const result = hasGroups ?
      groupBy(data, group, transform, limit(data, predicate)) :
      exec(transform(concat), [], data);

    return { data: result, total: total };
  }

  return {
    data: hasGroups ? groupBy(data, group) : data,
    total: total
  };
};
