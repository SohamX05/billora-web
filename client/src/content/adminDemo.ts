import type { TrialRecord, OrderRecord } from '../api/types';

/**
 * MADE-UP: fake rows for the admin page. Not real people.
 * TODO(backend): replace with GET /api/admin/trials and GET /api/admin/orders.
 */
export const demoTrials: TrialRecord[] = [
  { id: 'T-1009', name: 'Anita Verma', email: 'anita@example.com', phone: '9876500011', businessName: 'Verma Medicals', businessType: 'Retail shop', state: 'Uttar Pradesh', platform: 'windows', startedAt: '2026-10-18T10:12:00+05:30', status: 'active' },
  { id: 'T-1008', name: 'Rahul Das', email: 'rahul@example.com', phone: '9830012345', businessName: 'Das Hardware', businessType: 'Retail shop', state: 'West Bengal', platform: 'windows', startedAt: '2026-10-16T16:40:00+05:30', status: 'active' },
  { id: 'T-1007', name: 'Meera Iyer', email: 'meera@example.com', phone: '9445098765', businessName: 'Iyer Traders', businessType: 'Wholesale / distribution', state: 'Tamil Nadu', platform: 'android', startedAt: '2026-10-11T09:05:00+05:30', status: 'converted' },
  { id: 'T-1006', name: 'Imran Shaikh', email: 'imran@example.com', phone: '9822054321', businessName: 'Shaikh Garments', businessType: 'Retail shop', state: 'Maharashtra', platform: 'windows', startedAt: '2026-10-05T12:30:00+05:30', status: 'expired' },
  { id: 'T-1005', name: 'Gurpreet Kaur', email: 'gurpreet@example.com', phone: '9814011223', businessName: 'Kaur Bakers', businessType: 'Food and restaurant', state: 'Punjab', platform: 'web', startedAt: '2026-10-02T18:15:00+05:30', status: 'expired' },
];

export const demoOrders: OrderRecord[] = [
  { id: 'O-2003', name: 'Meera Iyer', email: 'meera@example.com', businessName: 'Iyer Traders', amount: 7000, status: 'paid', createdAt: '2026-10-17T14:22:00+05:30', reference: 'DEMO-PAY-77812' },
  { id: 'O-2002', name: 'Karan Mehta', email: 'karan@example.com', businessName: 'Mehta Electronics', amount: 7000, status: 'pending', createdAt: '2026-10-15T11:02:00+05:30', reference: 'DEMO-PAY-77790' },
  { id: 'O-2001', name: 'Sunita Patil', email: 'sunita@example.com', businessName: 'Patil Kirana', amount: 7000, status: 'paid', createdAt: '2026-10-09T19:47:00+05:30', reference: 'DEMO-PAY-77654' },
];
