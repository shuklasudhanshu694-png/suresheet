import type { ColumnRole, InferredType } from '@core/types';

export type RoleCategory =
  | 'identity'
  | 'org'
  | 'product'
  | 'time'
  | 'metric'
  | 'status'
  | 'meta';

export interface RoleMetadata {
  readonly role: ColumnRole;
  readonly category: RoleCategory;
  readonly compatibleTypes: ReadonlyArray<InferredType>;
  readonly description: string;
}

const ALL_TYPES: ReadonlyArray<InferredType> = ['string', 'number', 'date', 'boolean', 'mixed'];
const NUMERIC: ReadonlyArray<InferredType> = ['number', 'mixed'];
const DATE_LIKE: ReadonlyArray<InferredType> = ['date', 'string'];
const TEXT_LIKE: ReadonlyArray<InferredType> = ['string', 'mixed'];

function categoryOf(role: ColumnRole): RoleCategory {
  if (role === 'id') return 'identity';
  if (role.startsWith('person.')) return 'identity';
  if (role.startsWith('org.')) return 'org';
  if (role.startsWith('product.')) return 'product';
  if (role.startsWith('time.')) return 'time';
  if (role.startsWith('metric.')) return 'metric';
  if (role.startsWith('status.')) return 'status';
  return 'meta';
}

function typesOf(role: ColumnRole): ReadonlyArray<InferredType> {
  if (role === 'id') return ALL_TYPES;
  if (role.startsWith('time.')) return DATE_LIKE;
  if (role.startsWith('metric.')) return NUMERIC;
  if (role === 'person.email') return TEXT_LIKE;
  if (role === 'person.phone') return ['string', 'number'];
  if (role === 'person.pincode') return ['string', 'number'];
  if (role.startsWith('status.')) return ['string', 'number'];
  if (role === 'person.dob') return DATE_LIKE;
  if (role === 'person.age') return NUMERIC;
  return ALL_TYPES;
}

function describe(role: ColumnRole): string {
  const map: Partial<Record<ColumnRole, string>> = {
    id: 'Unique identifier for a row',
    'person.name': 'Name of a person (customer, student, employee)',
    'person.email': 'Email address',
    'person.phone': 'Phone number',
    'person.dob': 'Date of birth',
    'person.age': 'Age in years',
    'person.gender': 'Gender',
    'person.address': 'Postal address',
    'person.pincode': 'PIN / ZIP code',
    'org.branch': 'Branch, store, or location',
    'org.department': 'Department',
    'org.designation': 'Job title / designation',
    'org.school': 'School name',
    'org.class': 'Class / grade',
    'org.subject': 'Subject',
    'product.name': 'Product name',
    'product.code': 'SKU / product code',
    'product.category': 'Product category',
    'product.unit': 'Unit of measure (kg, g, L)',
    'time.date': 'Date',
    'time.month': 'Month',
    'time.year': 'Year',
    'time.period': 'Period (week, quarter, fiscal)',
    'metric.amount': 'Amount in currency',
    'metric.quantity': 'Quantity',
    'metric.rate': 'Rate (per unit)',
    'metric.price': 'Price',
    'metric.cost': 'Cost',
    'metric.profit': 'Profit',
    'metric.discount': 'Discount',
    'metric.tax': 'Tax',
    'metric.percentage': 'Percentage value',
    'metric.salary': 'Salary',
    'metric.marks': 'Marks / score',
    'metric.attendance': 'Attendance percentage or count',
    'metric.stock': 'Stock / inventory level',
    'status.order': 'Order status',
    'status.payment': 'Payment status',
    'status.delivery': 'Delivery status',
    'status.attendance': 'Attendance status',
    'status.result': 'Result status',
    'meta.notes': 'Free-form notes',
    'meta.remarks': 'Remarks',
    unknown: 'Unassigned — role not determined',
  };
  return map[role] ?? 'Custom role';
}

export const ROLE_METADATA: Readonly<Record<ColumnRole, RoleMetadata>> = (
  [
    'id',
    'person.name',
    'person.email',
    'person.phone',
    'person.dob',
    'person.age',
    'person.gender',
    'person.address',
    'person.pincode',
    'org.branch',
    'org.department',
    'org.designation',
    'org.school',
    'org.class',
    'org.subject',
    'product.name',
    'product.code',
    'product.category',
    'product.unit',
    'time.date',
    'time.month',
    'time.year',
    'time.period',
    'metric.amount',
    'metric.quantity',
    'metric.rate',
    'metric.price',
    'metric.cost',
    'metric.profit',
    'metric.discount',
    'metric.tax',
    'metric.percentage',
    'metric.salary',
    'metric.marks',
    'metric.attendance',
    'metric.stock',
    'status.order',
    'status.payment',
    'status.delivery',
    'status.attendance',
    'status.result',
    'meta.notes',
    'meta.remarks',
    'unknown',
  ] as const
).reduce<Record<ColumnRole, RoleMetadata>>(
  (acc, role) => {
    acc[role] = {
      role,
      category: categoryOf(role),
      compatibleTypes: typesOf(role),
      description: describe(role),
    };
    return acc;
  },
  {} as Record<ColumnRole, RoleMetadata>,
);

export function isTypeCompatible(role: ColumnRole, type: InferredType): boolean {
  const meta = ROLE_METADATA[role];
  if (!meta) return true;
  return meta.compatibleTypes.includes(type);
}