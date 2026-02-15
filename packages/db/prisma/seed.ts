import { PrismaClient, Role, ListingStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const host = await prisma.user.upsert({
    where: { email: 'host@example.com' },
    update: {},
    create: {
      email: 'host@example.com',
      name: 'Demo Host',
      role: Role.host,
      password_hash: '$argon2id$v=19$m=65536,t=3,p=4$demo$demo',
    },
  });

  await prisma.user.upsert({
    where: { email: 'guest@example.com' },
    update: {},
    create: {
      email: 'guest@example.com',
      name: 'Demo Guest',
      role: Role.guest,
      password_hash: '$argon2id$v=19$m=65536,t=3,p=4$demo$demo',
    },
  });

  const listing = await prisma.listing.create({
    data: {
      host_user_id: host.id,
      title: 'Cozy downtown loft',
      description: 'Great for city trips.',
      address_line_1: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      country: 'US',
      postal_code: '94105',
      lat: 37.789,
      lng: -122.39,
      geo: 'POINT(-122.39 37.789)',
      property_type: 'apartment',
      room_type: 'entire_place',
      max_guests: 4,
      bedrooms: 2,
      beds: 2,
      baths: 1,
      base_price_cents: 18000,
      cleaning_fee_cents: 3500,
      status: ListingStatus.published,
      house_rules: { pets: false, smoking: false },
      amenities: ['wifi', 'kitchen', 'air_conditioning'],
    },
  });

  await prisma.listingAvailabilityRule.upsert({
    where: { listing_id: listing.id },
    update: {},
    create: {
      listing_id: listing.id,
      min_nights: 1,
      max_nights: 14,
      advance_notice_days: 0,
      checkin_days_allowed: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      checkout_days_allowed: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    },
  });
}

main().finally(() => prisma.$disconnect());
