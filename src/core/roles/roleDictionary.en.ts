import type { ColumnRole } from '@core/types';

export interface SynonymEntry {
  readonly role: ColumnRole;
  readonly weight: number;
}

/**
 * Header synonym dictionary (English).
 * Weight in [0, 1] expresses confidence that this exact header means this role.
 * A single header may map to multiple roles with different weights.
 */
export const HEADER_SYNONYMS_EN: Readonly<Record<string, ReadonlyArray<SynonymEntry>>> = {
  id: [{ role: 'id', weight: 1.0 }],
  'id no': [{ role: 'id', weight: 1.0 }],
  'sr no': [{ role: 'id', weight: 0.9 }],
  's no': [{ role: 'id', weight: 0.9 }],
  serial: [{ role: 'id', weight: 0.9 }],
  sn: [{ role: 'id', weight: 0.9 }],
  code: [{ role: 'id', weight: 0.6 }, { role: 'product.code', weight: 0.5 }],

  name: [{ role: 'person.name', weight: 0.85 }, { role: 'product.name', weight: 0.5 }],
  'customer name': [{ role: 'person.name', weight: 1.0 }],
  customer: [{ role: 'person.name', weight: 0.85 }],
  student: [{ role: 'person.name', weight: 0.85 }],
  employee: [{ role: 'person.name', weight: 0.85 }],
  'student name': [{ role: 'person.name', weight: 1.0 }],
  'employee name': [{ role: 'person.name', weight: 1.0 }],
  'full name': [{ role: 'person.name', weight: 1.0 }],

  email: [{ role: 'person.email', weight: 1.0 }],
  'email id': [{ role: 'person.email', weight: 1.0 }],
  mail: [{ role: 'person.email', weight: 0.9 }],

  phone: [{ role: 'person.phone', weight: 1.0 }],
  mobile: [{ role: 'person.phone', weight: 1.0 }],
  contact: [{ role: 'person.phone', weight: 0.8 }],
  'phone no': [{ role: 'person.phone', weight: 1.0 }],
  'mobile no': [{ role: 'person.phone', weight: 1.0 }],

  dob: [{ role: 'person.dob', weight: 1.0 }],
  'date of birth': [{ role: 'person.dob', weight: 1.0 }],
  birthday: [{ role: 'person.dob', weight: 0.9 }],
  age: [{ role: 'person.age', weight: 1.0 }],

  gender: [{ role: 'person.gender', weight: 1.0 }],
  sex: [{ role: 'person.gender', weight: 0.9 }],

  address: [{ role: 'person.address', weight: 1.0 }],
  city: [{ role: 'person.address', weight: 0.6 }, { role: 'org.branch', weight: 0.5 }],
  pincode: [{ role: 'person.pincode', weight: 1.0 }],
  pin: [{ role: 'person.pincode', weight: 1.0 }],
  zip: [{ role: 'person.pincode', weight: 1.0 }],
  'zip code': [{ role: 'person.pincode', weight: 1.0 }],

  branch: [{ role: 'org.branch', weight: 1.0 }],
  store: [{ role: 'org.branch', weight: 0.9 }],
  location: [{ role: 'org.branch', weight: 0.8 }],
  department: [{ role: 'org.department', weight: 1.0 }],
  dept: [{ role: 'org.department', weight: 1.0 }],
  designation: [{ role: 'org.designation', weight: 1.0 }],
  post: [{ role: 'org.designation', weight: 0.9 }],
  school: [{ role: 'org.school', weight: 1.0 }],
  class: [{ role: 'org.class', weight: 1.0 }],
  grade: [{ role: 'org.class', weight: 0.9 }],
  subject: [{ role: 'org.subject', weight: 1.0 }],

  product: [{ role: 'product.name', weight: 1.0 }],
  item: [{ role: 'product.name', weight: 0.9 }],
  'product name': [{ role: 'product.name', weight: 1.0 }],
  sku: [{ role: 'product.code', weight: 1.0 }],
  'product code': [{ role: 'product.code', weight: 1.0 }],
  category: [{ role: 'product.category', weight: 1.0 }],
  type: [{ role: 'product.category', weight: 0.7 }],
  unit: [{ role: 'product.unit', weight: 0.9 }, { role: 'metric.quantity', weight: 0.4 }],

  date: [{ role: 'time.date', weight: 1.0 }],
  'order date': [{ role: 'time.date', weight: 1.0 }],
  'invoice date': [{ role: 'time.date', weight: 1.0 }],
  month: [{ role: 'time.month', weight: 1.0 }],
  year: [{ role: 'time.year', weight: 1.0 }],
  period: [{ role: 'time.period', weight: 0.9 }],
  quarter: [{ role: 'time.period', weight: 1.0 }],

  amount: [{ role: 'metric.amount', weight: 1.0 }],
  amt: [{ role: 'metric.amount', weight: 1.0 }],
  total: [{ role: 'metric.amount', weight: 0.9 }],
  value: [{ role: 'metric.amount', weight: 0.7 }],
  'net amount': [{ role: 'metric.amount', weight: 1.0 }],
  'gross amount': [{ role: 'metric.amount', weight: 1.0 }],
  quantity: [{ role: 'metric.quantity', weight: 1.0 }],
  qty: [{ role: 'metric.quantity', weight: 1.0 }],
  rate: [{ role: 'metric.rate', weight: 1.0 }],
  price: [{ role: 'metric.price', weight: 1.0 }, { role: 'metric.rate', weight: 0.4 }],
  cost: [{ role: 'metric.cost', weight: 1.0 }],
  profit: [{ role: 'metric.profit', weight: 1.0 }],
  discount: [{ role: 'metric.discount', weight: 1.0 }],
  disc: [{ role: 'metric.discount', weight: 1.0 }],
  tax: [{ role: 'metric.tax', weight: 1.0 }],
  gst: [{ role: 'metric.tax', weight: 0.9 }],
  percent: [{ role: 'metric.percentage', weight: 1.0 }],
  percentage: [{ role: 'metric.percentage', weight: 1.0 }],
  salary: [{ role: 'metric.salary', weight: 1.0 }],
  pay: [{ role: 'metric.salary', weight: 0.8 }],
  marks: [{ role: 'metric.marks', weight: 1.0 }],
  score: [{ role: 'metric.marks', weight: 1.0 }],
  attendance: [{ role: 'metric.attendance', weight: 1.0 }],
  stock: [{ role: 'metric.stock', weight: 1.0 }],
  inventory: [{ role: 'metric.stock', weight: 0.9 }],

  status: [{ role: 'status.order', weight: 0.7 }, { role: 'status.payment', weight: 0.7 }],
  'order status': [{ role: 'status.order', weight: 1.0 }],
  'payment status': [{ role: 'status.payment', weight: 1.0 }],
  paid: [{ role: 'status.payment', weight: 0.9 }],
  payment: [{ role: 'status.payment', weight: 0.8 }],
  delivery: [{ role: 'status.delivery', weight: 1.0 }],
  result: [{ role: 'status.result', weight: 1.0 }],

  notes: [{ role: 'meta.notes', weight: 1.0 }],
  remarks: [{ role: 'meta.remarks', weight: 1.0 }],
  comment: [{ role: 'meta.notes', weight: 0.9 }],
};