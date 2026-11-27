import type { SynonymEntry } from './roleDictionary.en';

/**
 * Hindi header synonym dictionary. Same shape as English.
 * Kept intentionally small in v1 — expandable without code changes.
 */
export const HEADER_SYNONYMS_HI: Readonly<Record<string, ReadonlyArray<SynonymEntry>>> = {
  नाम: [{ role: 'person.name', weight: 1.0 }],
  'ग्राहक का नाम': [{ role: 'person.name', weight: 1.0 }],
  'छात्र का नाम': [{ role: 'person.name', weight: 1.0 }],
  'कर्मचारी का नाम': [{ role: 'person.name', weight: 1.0 }],

  ईमेल: [{ role: 'person.email', weight: 1.0 }],
  'ई-मेल': [{ role: 'person.email', weight: 1.0 }],

  फोन: [{ role: 'person.phone', weight: 1.0 }],
  मोबाइल: [{ role: 'person.phone', weight: 1.0 }],
  'फोन नंबर': [{ role: 'person.phone', weight: 1.0 }],

  जन्मतिथि: [{ role: 'person.dob', weight: 1.0 }],
  उम्र: [{ role: 'person.age', weight: 1.0 }],
  लिंग: [{ role: 'person.gender', weight: 1.0 }],
  पता: [{ role: 'person.address', weight: 1.0 }],
  शहर: [{ role: 'org.branch', weight: 0.8 }, { role: 'person.address', weight: 0.6 }],

  'शाखा': [{ role: 'org.branch', weight: 1.0 }],
  विभाग: [{ role: 'org.department', weight: 1.0 }],
  पद: [{ role: 'org.designation', weight: 1.0 }],
  कक्षा: [{ role: 'org.class', weight: 1.0 }],
  विषय: [{ role: 'org.subject', weight: 1.0 }],

  उत्पाद: [{ role: 'product.name', weight: 1.0 }],
  वस्तु: [{ role: 'product.name', weight: 0.9 }],
  श्रेणी: [{ role: 'product.category', weight: 1.0 }],

  तारीख: [{ role: 'time.date', weight: 1.0 }],
  दिनांक: [{ role: 'time.date', weight: 1.0 }],
  महीना: [{ role: 'time.month', weight: 1.0 }],
  वर्ष: [{ role: 'time.year', weight: 1.0 }],

  राशि: [{ role: 'metric.amount', weight: 1.0 }],
  'कुल राशि': [{ role: 'metric.amount', weight: 1.0 }],
  मात्रा: [{ role: 'metric.quantity', weight: 1.0 }],
  दर: [{ role: 'metric.rate', weight: 1.0 }],
  मूल्य: [{ role: 'metric.price', weight: 1.0 }],
  लाभ: [{ role: 'metric.profit', weight: 1.0 }],
  छूट: [{ role: 'metric.discount', weight: 1.0 }],
  कर: [{ role: 'metric.tax', weight: 1.0 }],
  वेतन: [{ role: 'metric.salary', weight: 1.0 }],
  अंक: [{ role: 'metric.marks', weight: 1.0 }],
  उपस्थिति: [{ role: 'metric.attendance', weight: 1.0 }],
  स्टॉक: [{ role: 'metric.stock', weight: 1.0 }],

  स्थिति: [{ role: 'status.order', weight: 0.6 }, { role: 'status.payment', weight: 0.6 }],
  'भुगतान स्थिति': [{ role: 'status.payment', weight: 1.0 }],
  'ऑर्डर स्थिति': [{ role: 'status.order', weight: 1.0 }],
};