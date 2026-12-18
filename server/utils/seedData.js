import User from '../models/User.js';
import Region from '../models/Region.js';
import ViolationRule from '../models/ViolationRule.js';
import ViolationReport from '../models/ViolationReport.js';
import Fine from '../models/Fine.js';
import Dispute from '../models/Dispute.js';
import { ensureSampleEvidenceFiles } from './sampleEvidence.js';

export const seedTrafficGuardData = async ({ reset = true } = {}) => {
  if (!reset) {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return { seeded: false };
    }
  }

  await Promise.all([
    Dispute.deleteMany({}),
    Fine.deleteMany({}),
    ViolationReport.deleteMany({}),
    ViolationRule.deleteMany({}),
    User.deleteMany({}),
    Region.deleteMany({})
  ]);

  const evidenceMap = ensureSampleEvidenceFiles();

  const regions = await Region.insertMany([
    {
      name: 'Central Metro District',
      code: 'CMD-01',
      city: 'Metro City',
      zones: ['5th Ave & Market St', 'Civic Center Plaza', 'Union Station Corridor'],
      contactEmail: 'central.dispatch@trafficguard.gov'
    },
    {
      name: 'North Corridor Zone',
      code: 'NCZ-02',
      city: 'Metro City',
      zones: ['North Ring Road', 'Oakridge School Zone', 'Tech Park Parkway'],
      contactEmail: 'north.dispatch@trafficguard.gov'
    },
    {
      name: 'South Harbor Precinct',
      code: 'SHP-03',
      city: 'Metro City',
      zones: ['Harbor Plaza', 'Pier 7 Boulevard', 'Coastal Bypass'],
      contactEmail: 'south.dispatch@trafficguard.gov'
    },
    {
      name: 'East Industrial Sector',
      code: 'EIS-04',
      city: 'Metro City',
      zones: ['Freight Terminal Rd', 'Foundry Avenue', 'East Gate Crossing'],
      contactEmail: 'east.dispatch@trafficguard.gov'
    },
    {
      name: 'West Express Highway',
      code: 'WEH-05',
      city: 'Metro City',
      zones: ['Westbound Expressway', 'Airport Connector', 'Hillside Interchange'],
      contactEmail: 'west.dispatch@trafficguard.gov'
    }
  ]);

  const [central, north, south] = regions;

  const rules = await ViolationRule.insertMany([
    {
      code: 'V-101',
      title: 'Red Light Signal Violation',
      category: 'Signal & Signage',
      baseFine: 150,
      demeritPoints: 3,
      severity: 'high',
      description: 'Entering an intersection after the traffic signal has turned solid red.'
    },
    {
      code: 'V-102',
      title: 'Excessive Speeding',
      category: 'Speeding',
      baseFine: 180,
      demeritPoints: 3,
      severity: 'high',
      description: 'Exceeding posted speed limits by more than 20 km/h, including school/work zones.'
    },
    {
      code: 'V-103',
      title: 'Wrong-Way Driving',
      category: 'Reckless Driving',
      baseFine: 250,
      demeritPoints: 5,
      severity: 'critical',
      description: 'Operating a vehicle against designated one-way or divided highway traffic flow.'
    },
    {
      code: 'V-104',
      title: 'Helmet or Seatbelt Non-Compliance',
      category: 'Safety Gear',
      baseFine: 75,
      demeritPoints: 1,
      severity: 'low',
      description: 'Rider without certified helmet or driver/front passenger without fastened seatbelt.'
    },
    {
      code: 'V-105',
      title: 'Crosswalk or Emergency Lane Obstruction',
      category: 'Parking & Obstruction',
      baseFine: 110,
      demeritPoints: 2,
      severity: 'medium',
      description: 'Stopping, parking, or blocking marked pedestrian crosswalks, hydrants, or emergency lanes.'
    },
    {
      code: 'V-106',
      title: 'Mobile Device Use While Driving',
      category: 'Reckless Driving',
      baseFine: 140,
      demeritPoints: 2,
      severity: 'medium',
      description: 'Holding or operating a handheld communication device while in active traffic.'
    },
    {
      code: 'V-107',
      title: 'Obscured or Expired Registration Plate',
      category: 'Documentation',
      baseFine: 120,
      demeritPoints: 1,
      severity: 'medium',
      description: 'Vehicle operating with unreadable, altered, or expired registration plates.'
    }
  ]);

  const [redLightRule, speedRule, wrongWayRule, , crosswalkRule] = rules;

  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@trafficguard.gov',
    password: 'Password123!',
    role: 'admin',
    phone: '+1-555-0100',
    badgeNumber: 'TG-ADM-001'
  });

  const officerCentral = await User.create({
    name: 'Officer Marcus Reid',
    email: 'officer.central@trafficguard.gov',
    password: 'Password123!',
    role: 'officer',
    region: central._id,
    phone: '+1-555-0142',
    badgeNumber: 'TG-OFF-204'
  });

  const officerNorth = await User.create({
    name: 'Officer Priya Nair',
    email: 'officer.north@trafficguard.gov',
    password: 'Password123!',
    role: 'officer',
    region: north._id,
    phone: '+1-555-0178',
    badgeNumber: 'TG-OFF-318'
  });

  const citizen1 = await User.create({
    name: 'Aarav Mehta',
    email: 'citizen@trafficguard.gov',
    password: 'Password123!',
    role: 'citizen',
    phone: '+1-555-0211',
    vehiclePlates: ['MH12AB4821', 'MH14XY7710']
  });

  const citizen2 = await User.create({
    name: 'Claire Bennett',
    email: 'citizen2@trafficguard.gov',
    password: 'Password123!',
    role: 'citizen',
    phone: '+1-555-0294',
    vehiclePlates: ['KA05MN9012', 'DL3CAB1920']
  });

  const reportVerified = await ViolationReport.create({
    reportNumber: 'RPT-2026-1001',
    reportedBy: citizen2._id,
    region: central._id,
    assignedOfficer: officerCentral._id,
    violationRule: redLightRule._id,
    violationType: redLightRule.title,
    vehiclePlate: 'MH12AB4821',
    vehicleType: 'Car / Sedan',
    location: '5th Ave & Market St Junction, Northbound',
    incidentDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    description: 'Sedan crossed the white stop bar 3 seconds after signal turned solid red, forcing turning pedestrians to wait.',
    evidenceFiles: [evidenceMap['sample-redlight-mh12ab4821.svg']],
    status: 'verified',
    reviewedBy: officerCentral._id,
    reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    reviewNotes: 'Clear signal phase and readable license plate confirmed in dashcam frame.',
    timeline: [
      {
        action: 'Report Submitted',
        actorName: citizen2.name,
        actorRole: 'citizen',
        note: 'Initial citizen violation report uploaded with photo evidence.',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        action: 'Verified & Citation Issued',
        actorName: officerCentral.name,
        actorRole: 'officer',
        note: 'Confirmed red light violation under V-101. Fine TG-FN-2026-4001 generated.',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ]
  });

  const fineUnpaid = await Fine.create({
    fineNumber: 'TG-FN-2026-4001',
    report: reportVerified._id,
    region: central._id,
    issuedBy: officerCentral._id,
    offender: citizen1._id,
    vehiclePlate: 'MH12AB4821',
    violationRule: redLightRule._id,
    violationTitle: redLightRule.title,
    amount: 150,
    demeritPoints: 3,
    dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    notes: 'Verified via Central Metro District evidence queue.',
    status: 'unpaid'
  });

  reportVerified.fine = fineUnpaid._id;
  await reportVerified.save();

  const reportSpeed = await ViolationReport.create({
    reportNumber: 'RPT-2026-1002',
    reportedBy: citizen1._id,
    region: north._id,
    assignedOfficer: officerNorth._id,
    violationRule: speedRule._id,
    violationType: speedRule.title,
    vehiclePlate: 'KA05MN9012',
    vehicleType: 'SUV / Pickup',
    location: 'North Ring Road near Oakridge School Zone',
    incidentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    description: 'SUV overtook school bus at high speed inside posted 50 km/h school zone.',
    evidenceFiles: [evidenceMap['sample-speeding-ka05mn9012.svg']],
    status: 'verified',
    reviewedBy: officerNorth._id,
    reviewedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    reviewNotes: 'Speed radar overlay and vehicle registration validated.',
    timeline: [
      {
        action: 'Report Submitted',
        actorName: citizen1.name,
        actorRole: 'citizen',
        note: 'Submitted evidence from North Corridor.',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        action: 'Verified & Citation Issued',
        actorName: officerNorth.name,
        actorRole: 'officer',
        note: 'Issued fine TG-FN-2026-4002 for school zone speeding.',
        timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
      }
    ]
  });

  const finePaid = await Fine.create({
    fineNumber: 'TG-FN-2026-4002',
    report: reportSpeed._id,
    region: north._id,
    issuedBy: officerNorth._id,
    offender: citizen2._id,
    vehiclePlate: 'KA05MN9012',
    violationRule: speedRule._id,
    violationTitle: speedRule.title,
    amount: 180,
    demeritPoints: 3,
    dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    notes: 'School zone radar enforcement citation.',
    status: 'paid',
    payment: {
      method: 'card',
      transactionId: 'TXN-9928410-NCZ',
      paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      paidBy: citizen2._id,
      payerName: citizen2.name,
      last4: '4242'
    }
  });

  reportSpeed.fine = finePaid._id;
  await reportSpeed.save();

  const fineDisputed = await Fine.create({
    fineNumber: 'TG-FN-2026-4003',
    region: central._id,
    issuedBy: officerCentral._id,
    offender: citizen1._id,
    vehiclePlate: 'MH14XY7710',
    violationRule: crosswalkRule._id,
    violationTitle: crosswalkRule.title,
    amount: 110,
    demeritPoints: 2,
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    notes: 'Automated curb sensor citation at Civic Center Plaza.',
    status: 'disputed',
    payment: {
      method: 'upi',
      transactionId: 'TXN-8841205-CMD',
      paidAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      paidBy: citizen1._id,
      payerName: citizen1.name,
      last4: 'UPI'
    }
  });

  await Dispute.create({
    disputeNumber: 'DSP-2026-2001',
    fine: fineDisputed._id,
    filedBy: citizen1._id,
    region: central._id,
    reasonCategory: 'Emergency Exemption',
    statement: 'Vehicle pulled slightly forward into the outer crosswalk margin to allow an ambulance through behind us at Civic Center Plaza.',
    status: 'pending',
    refundRequested: true
  });

  await ViolationReport.create({
    reportNumber: 'RPT-2026-1003',
    reportedBy: citizen1._id,
    region: central._id,
    violationRule: crosswalkRule._id,
    violationType: crosswalkRule.title,
    vehiclePlate: 'DL3CAB1920',
    vehicleType: 'Auto / Taxi',
    location: 'Civic Center Plaza Eastbound Crosswalk',
    incidentDate: new Date(Date.now() - 10 * 60 * 60 * 1000),
    description: 'Cab remained parked directly across the pedestrian ramp for over 4 minutes during rush hour.',
    evidenceFiles: [evidenceMap['sample-crosswalk-dl3cab1920.svg']],
    status: 'submitted',
    timeline: [
      {
        action: 'Report Submitted',
        actorName: citizen1.name,
        actorRole: 'citizen',
        note: 'Report queued for Central Metro District verification.',
        timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000)
      }
    ]
  });

  await ViolationReport.create({
    reportNumber: 'RPT-2026-1004',
    reportedBy: citizen2._id,
    region: north._id,
    assignedOfficer: officerNorth._id,
    violationRule: wrongWayRule._id,
    violationType: wrongWayRule.title,
    vehiclePlate: 'TN09ZX3341',
    vehicleType: 'Motorcycle / Two-Wheeler',
    location: 'Tech Park Parkway One-Way Exit',
    incidentDate: new Date(Date.now() - 5 * 60 * 60 * 1000),
    description: 'Two-wheeler entered the northbound one-way ramp heading southbound against oncoming traffic.',
    evidenceFiles: [evidenceMap['sample-wrongway-tn09zx3341.svg']],
    status: 'under_review',
    timeline: [
      {
        action: 'Report Submitted',
        actorName: citizen2.name,
        actorRole: 'citizen',
        note: 'Report queued for North Corridor Zone.',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000)
      },
      {
        action: 'Claimed for Review',
        actorName: officerNorth.name,
        actorRole: 'officer',
        note: 'Officer Priya Nair opened evidence inspection.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
      }
    ]
  });

  await ViolationReport.create({
    reportNumber: 'RPT-2026-1005',
    reportedBy: citizen1._id,
    region: south._id,
    assignedOfficer: admin._id,
    violationRule: redLightRule._id,
    violationType: redLightRule.title,
    vehiclePlate: 'AP28CD0091',
    vehicleType: 'Commercial Truck',
    location: 'Pier 7 Boulevard Intersection',
    incidentDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    description: 'Reported truck running amber-to-red transition.',
    evidenceFiles: [evidenceMap['sample-redlight-mh12ab4821.svg']],
    status: 'rejected',
    reviewedBy: admin._id,
    reviewedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    rejectionReason: 'Uploaded frame does not match reported plate AP28CD0091; timestamp ambiguity.',
    timeline: [
      {
        action: 'Report Submitted',
        actorName: citizen1.name,
        actorRole: 'citizen',
        note: 'Report submitted for South Harbor Precinct.',
        timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000)
      },
      {
        action: 'Rejected',
        actorName: admin.name,
        actorRole: 'admin',
        note: 'Plate mismatch between form entry and attached capture.',
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000)
      }
    ]
  });

  return { seeded: true };
};
