/** Organization form values. A plain module (no 'use client') so server pages such as /onboarding get the real
 *  object: a value exported from a 'use client' file reaches server code only as a placeholder. */
export type OrgFormValues = {
  organization_name: string;
  organization_type: string;
  address: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  contact_person: string;
  operating_hours_open: string;
  operating_hours_close: string;
  verification_details: string;
  accepted_categories: string[];
  storage_capabilities: string[];
  receiving_capacity: number | string;
  required_quantity: number | string;
};

export const emptyOrg: OrgFormValues = {
  organization_name: '',
  organization_type: '',
  address: '',
  area: '',
  latitude: null,
  longitude: null,
  phone: '',
  contact_person: '',
  operating_hours_open: '09:00',
  operating_hours_close: '21:00',
  verification_details: '',
  accepted_categories: [],
  storage_capabilities: ['ambient'],
  receiving_capacity: '',
  required_quantity: '',
};
