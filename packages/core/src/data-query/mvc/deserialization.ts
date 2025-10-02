import { compose } from "../funcs";
import { GroupResult } from "../grouping/group-descriptor.interface";
import { AggregateResult } from "../transducers";
import { isPresent } from "../utils";

// tslint:disable:max-line-length
/**
 * Represents the grouped result returned by the UI for ASP.NET MVC `ToDataSourceResult` method.
 */
export type ServerGroupResult = {
    /**
     * Contains either the subgroups or the data items.
     */
    Items: Object[];
    /**
     * The aggregated values for the group. An [AggregateResult]({% slug api_kendo-data-query_aggregateresult %}) instance.
     */
    Aggregates: any;
    /**
     * The field by which the data items are grouped.
     */
    Member: string;
    /**
     * The group key.
     */
    Key: any;
    /**
     * Determines if `Items` contains subgroups.
     */
    HasSubgroups: boolean
};
// tslint:enable:max-line-length

const set = (field, target, value) => {
  target[field] = value;
  return target;
};

const toCamelCase = str => str.replace(/(^[A-Z])/g, (_, g1) => g1.toLowerCase());

const prop = (fieldName: string) => (obj: any) => {
  const value = obj[fieldName];
  if (isPresent(value)) {
    return value;
  }
  return obj[toCamelCase(fieldName)];
};

const member = prop("Member");
const aggregateMethodName = prop("AggregateMethodName");
const value = prop("Value");

const convert = mapper => values => Object.keys(values).reduce(mapper.bind(null, values), {});
const translateAggregate = convert((source, acc, field) => set(field.toLowerCase(), acc, source[field]));
const translateAggregates = convert((source, acc, field) => set(field, acc, translateAggregate(source[field])));
const valueOrDefault = (value, defaultValue) => isPresent(value) ? value : defaultValue;

const normalizeGroup = group => ({
  aggregates: group.Aggregates || group.aggregates,
  field: group.Member || group.member || group.field,
  hasSubgroups: group.HasSubgroups || group.hasSubgroups || false,
  items: group.Items || group.items,
  value: valueOrDefault(group.Key, valueOrDefault(group.key, group.value))
});

const translateGroup = compose(
  ({ field, hasSubgroups, value, aggregates, items }) => ({
    aggregates: translateAggregates(aggregates),
    field,
    items: hasSubgroups ? items.map(translateGroup) : items,
    value
  }),
  normalizeGroup
);

// tslint:disable:max-line-length
/**
 * Converts the grouped result, which is returned into the `Data` field of the UI for ASP.NET MVC `ToDataSourceResult` method, to a comparable format.
 * @param data - The value of the `Data` field of the response.
 * @returns {GroupResult[]} - The converted result.
 */
export const translateDataSourceResultGroups = (data: any[]): GroupResult[] => data.map(translateGroup);

/**
 * Converts the `AggregateResults` field content, which is returned by the UI for ASP.NET MVC `ToDataSourceResult` method, to a comparable format.
 * @param data - The value of the `AggregateResults` field of the response.
 * @returns {AggregateResult} - The converted result.
 */
// tslint:enable:max-line-length
export const translateAggregateResults = (data: any[]): AggregateResult => (
  (data || []).reduce((acc, x) => set(member(x), acc, set(aggregateMethodName(x).toLowerCase(), acc[member(x)] || {}, value(x))), {})
);
