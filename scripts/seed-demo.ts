import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

/**
 * Seeds clearly marked DEMO data for testing:
 * - Uses 3 primary industries (from the 12 seeded by 0003_seed_industries.sql)
 * - 6 realistic DEMO factories (5 verified, 1 pending for admin review testing)
 * - 10 DEMO products
 * - 3 DEMO RFQs
 * - 5 SEO blog post DRAFTS targeting the exact keywords in the brief
 *
 * Run with: npm run seed:demo
 * Remove before launch with: npm run clean:demo
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log('Seeding DEMO data for BD Sourcing Partner...');

  const { data: industries, error: indError } = await supabase
    .from('industries')
    .select('id, slug, name')
    .in('slug', ['garments-knitwear', 'leather-footwear', 'jute-products']);

  if (indError || !industries || industries.length < 3) {
    throw new Error(
      'Core industries not found. Please run SQL migrations 0001–0003 in Supabase first.'
    );
  }

  const indMap = new Map(industries.map((i) => [i.slug, i.id]));
  const garmentsId = indMap.get('garments-knitwear')!;
  const leatherId = indMap.get('leather-footwear')!;
  const juteId = indMap.get('jute-products')!;

  interface DemoFactorySeed {
    name: string;
    slug: string;
    description: string;
    address: string;
    city: string;
    year_established: number;
    employees: number;
    capacity: string;
    moq: number;
    lead_time_days: number;
    certifications: string[];
    status: 'verified' | 'pending';
    verified_at: string | null;
    verification_checklist: {
      trade_licence_checked: boolean;
      physical_visit_completed: boolean;
      visit_date: string | null;
      photos_taken: boolean;
      certificates_verified: boolean;
    };
    verification_notes: string;
    contact_email: string;
    contact_phone: string;
    is_featured: boolean;
    is_demo: boolean;
    industryId: string;
  }

  // 1. Seed 6 DEMO factories (5 verified, 1 pending)
  const demoFactories: DemoFactorySeed[] = [
    {
      name: '[DEMO] Konabari Knit Composite Ltd.',
      slug: 'demo-konabari-knit-composite',
      description:
        'DEMO listing — Vertically integrated knitwear manufacturer in Konabari, Gazipur specializing in organic cotton tees, French terry hoodies, and heavyweight fleece for UK and EU brands.',
      address: 'Plot 14, BSCIC Industrial Road, Konabari, Gazipur 1700',
      city: 'Gazipur',
      year_established: 2012,
      employees: 680,
      capacity: '450,000 pcs / month',
      moq: 500,
      lead_time_days: 55,
      certifications: ['LEED', 'BSCI', 'OEKO-TEX', 'GOTS'],
      status: 'verified',
      verified_at: new Date('2026-10-15T06:00:00Z').toISOString(),
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: true,
        visit_date: '2026-10-12',
        photos_taken: true,
        certificates_verified: true,
      },
      verification_notes: 'DEMO: Inspected knitting floor, cutting tables, and in-house lab.',
      contact_email: 'demo-konabari@example.com',
      contact_phone: '+8801700000101',
      is_featured: true,
      is_demo: true,
      industryId: garmentsId,
    },
    {
      name: '[DEMO] Ashulia Woven & Denim Works',
      slug: 'demo-ashulia-woven-denim',
      description:
        'DEMO listing — Export-oriented woven shirt, chino, and selvedge denim factory in Ashulia, Savar with modern ozone washing and laser finishing lines.',
      address: 'DEPZ Link Road, Ashulia, Savar, Dhaka',
      city: 'Savar / Ashulia',
      year_established: 2009,
      employees: 1120,
      capacity: '320,000 pcs / month',
      moq: 1000,
      lead_time_days: 65,
      certifications: ['WRAP', 'SEDEX', 'RSC / Accord', 'OEKO-TEX'],
      status: 'verified',
      verified_at: new Date('2026-10-20T06:00:00Z').toISOString(),
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: true,
        visit_date: '2026-10-18',
        photos_taken: true,
        certificates_verified: true,
      },
      verification_notes: 'DEMO: Verified RSC structural letter and wet-wash ETP operation.',
      contact_email: 'demo-ashulia@example.com',
      contact_phone: '+8801700000102',
      is_featured: true,
      is_demo: true,
      industryId: garmentsId,
    },
    {
      name: '[DEMO] Fatullah Boutique Apparel Studio',
      slug: 'demo-fatullah-boutique-apparel',
      description:
        'DEMO listing — Flexible low-MOQ knitwear and activewear producer in Fatullah, Narayanganj tailored for emerging DTC and Shopify clothing labels.',
      address: 'Bscic Enayetnagar, Fatullah, Narayanganj',
      city: 'Narayanganj',
      year_established: 2018,
      employees: 185,
      capacity: '90,000 pcs / month',
      moq: 300,
      lead_time_days: 45,
      certifications: ['BSCI', 'OEKO-TEX'],
      status: 'verified',
      verified_at: new Date('2026-11-02T06:00:00Z').toISOString(),
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: true,
        visit_date: '2026-11-01',
        photos_taken: true,
        certificates_verified: true,
      },
      verification_notes: 'DEMO: Strong sample room turnaround (7–10 days).',
      contact_email: 'demo-fatullah@example.com',
      contact_phone: '+8801700000103',
      is_featured: true,
      is_demo: true,
      industryId: garmentsId,
    },
    {
      name: '[DEMO] Savar Heritage Leather Goods',
      slug: 'demo-savar-heritage-leather',
      description:
        'DEMO listing — Full-grain vegetable-tanned leather bags, belts, wallets, and corporate accessories exported to Germany, Japan, and the United States.',
      address: 'Hemayetpur Industrial Zone, Savar, Dhaka',
      city: 'Savar / Ashulia',
      year_established: 2014,
      employees: 240,
      capacity: '45,000 units / month',
      moq: 250,
      lead_time_days: 45,
      certifications: ['LWG', 'ISO 9001', 'SEDEX'],
      status: 'verified',
      verified_at: new Date('2026-11-08T06:00:00Z').toISOString(),
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: true,
        visit_date: '2026-11-06',
        photos_taken: true,
        certificates_verified: true,
      },
      verification_notes: 'DEMO: Inspected clicking dies, edge-painting room, and LWG supplier invoices.',
      contact_email: 'demo-leather@example.com',
      contact_phone: '+8801700000104',
      is_featured: true,
      is_demo: true,
      industryId: leatherId,
    },
    {
      name: '[DEMO] Rupganj Eco Jute Exports',
      slug: 'demo-rupganj-eco-jute',
      description:
        'DEMO listing — Biodegradable jute shopping bags, wine totes, woven storage baskets, and custom screen-printed retail packaging made from Bangladesh golden fiber.',
      address: 'Kanchan Industrial Corridor, Rupganj, Narayanganj',
      city: 'Narayanganj',
      year_established: 2016,
      employees: 160,
      capacity: '180,000 bags / month',
      moq: 500,
      lead_time_days: 35,
      certifications: ['ISO 9001', 'SEDEX'],
      status: 'verified',
      verified_at: new Date('2026-11-12T06:00:00Z').toISOString(),
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: true,
        visit_date: '2026-11-10',
        photos_taken: true,
        certificates_verified: true,
      },
      verification_notes: 'DEMO: Verified AZO-free ink documentation and export packing area.',
      contact_email: 'demo-jute@example.com',
      contact_phone: '+8801700000105',
      is_featured: false,
      is_demo: true,
      industryId: juteId,
    },
    {
      name: '[DEMO] Tongi Footwear Craft Industries',
      slug: 'demo-tongi-footwear-craft',
      description:
        'DEMO listing — Pending verification application for vulcanized canvas sneakers and leather dress footwear in Tongi, Gazipur.',
      address: 'BSCIC Tongi, Gazipur',
      city: 'Tongi',
      year_established: 2020,
      employees: 210,
      capacity: '60,000 pairs / month',
      moq: 600,
      lead_time_days: 50,
      certifications: ['ISO 9001'],
      status: 'pending',
      verified_at: null,
      verification_checklist: {
        trade_licence_checked: true,
        physical_visit_completed: false,
        visit_date: null,
        photos_taken: false,
        certificates_verified: false,
      },
      verification_notes: 'DEMO: Pending physical visit in Tongi.',
      contact_email: 'demo-tongi@example.com',
      contact_phone: '+8801700000106',
      is_featured: false,
      is_demo: true,
      industryId: leatherId,
    },
  ];

  const factoryIdBySlug = new Map<string, string>();

  for (const item of demoFactories) {
    const { industryId, ...factoryPayload } = item;
    const { data: upserted, error } = await supabase
      .from('factories')
      .upsert(factoryPayload, { onConflict: 'slug' })
      .select('id, slug')
      .single();

    if (error || !upserted) {
      throw new Error(`Failed to upsert factory ${item.slug}: ${error?.message}`);
    }

    factoryIdBySlug.set(upserted.slug, upserted.id);

    await supabase.from('factory_industries').upsert(
      { factory_id: upserted.id, industry_id: industryId },
      { onConflict: 'factory_id,industry_id' }
    );
  }

  // 2. Seed 10 DEMO products
  const demoProducts = [
    {
      factorySlug: 'demo-konabari-knit-composite',
      industry_id: garmentsId,
      title: '[DEMO] 280 GSM Heavyweight Organic Cotton T-Shirt',
      slug: 'demo-280gsm-organic-cotton-tshirt',
      description: 'Combed ring-spun 100% GOTS organic cotton boxy tee with enzyme wash and custom woven neck label.',
      moq: 500,
      price_range: '$3.80 – $4.90 FOB',
    },
    {
      factorySlug: 'demo-konabari-knit-composite',
      industry_id: garmentsId,
      title: '[DEMO] 420 GSM French Terry Pullover Hoodie',
      slug: 'demo-420gsm-french-terry-hoodie',
      description: 'Loopback heavyweight cotton fleece hoodie with double-lined hood, ribbed cuffs, and custom screen or puff print.',
      moq: 500,
      price_range: '$9.50 – $12.80 FOB',
    },
    {
      factorySlug: 'demo-ashulia-woven-denim',
      industry_id: garmentsId,
      title: '[DEMO] 13 oz Straight-Fit Raw & Washed Denim Jeans',
      slug: 'demo-13oz-straight-fit-denim',
      description: 'Sustainable ozone-washed cotton denim trousers with YKK brass hardware and custom leather waist patch.',
      moq: 1000,
      price_range: '$8.90 – $11.50 FOB',
    },
    {
      factorySlug: 'demo-ashulia-woven-denim',
      industry_id: garmentsId,
      title: '[DEMO] Brushed Cotton Twill Overshirt',
      slug: 'demo-brushed-cotton-twill-overshirt',
      description: 'Structured 260 GSM woven utility overshirt with twin chest pockets and corozo buttons.',
      moq: 800,
      price_range: '$7.80 – $9.90 FOB',
    },
    {
      factorySlug: 'demo-fatullah-boutique-apparel',
      industry_id: garmentsId,
      title: '[DEMO] Low-MOQ Performance Seamless-Look Activewear Set',
      slug: 'demo-low-moq-activewear-set',
      description: 'Moisture-wicking recycled polyester/elastane training top and leggings tailored for emerging DTC labels.',
      moq: 300,
      price_range: '$6.20 – $8.40 FOB',
    },
    {
      factorySlug: 'demo-fatullah-boutique-apparel',
      industry_id: garmentsId,
      title: '[DEMO] Pique Polo Shirt with Embroidered Crest',
      slug: 'demo-pique-polo-shirt',
      description: '220 GSM breathable cotton pique polo ideal for corporate uniforms and heritage menswear brands.',
      moq: 300,
      price_range: '$4.20 – $5.60 FOB',
    },
    {
      factorySlug: 'demo-savar-heritage-leather',
      industry_id: leatherId,
      title: '[DEMO] Full-Grain Vegetable-Tanned Weekender Duffle Bag',
      slug: 'demo-leather-weekender-duffle',
      description: 'Hand-finished cowhide travel duffle with cotton twill lining, antique brass zips, and debossed private label.',
      moq: 250,
      price_range: '$34.00 – $46.00 FOB',
    },
    {
      factorySlug: 'demo-savar-heritage-leather',
      industry_id: leatherId,
      title: '[DEMO] RFID-Blocked Minimalist Leather Bifold Wallet',
      slug: 'demo-rfid-leather-wallet',
      description: 'Slim vegetable-tanned leather wallet delivered in custom FSC gift boxes for European retail.',
      moq: 300,
      price_range: '$5.80 – $7.90 FOB',
    },
    {
      factorySlug: 'demo-rupganj-eco-jute',
      industry_id: juteId,
      title: '[DEMO] Laminated Gusseted Jute Grocery Tote Bag',
      slug: 'demo-laminated-jute-tote-bag',
      description: 'Heavy-duty golden fiber retail tote with padded cotton webbing handles and AZO-free brand printing.',
      moq: 500,
      price_range: '$1.35 – $2.10 FOB',
    },
    {
      factorySlug: 'demo-rupganj-eco-jute',
      industry_id: juteId,
      title: '[DEMO] Braided Natural Jute Home Storage Basket Set',
      slug: 'demo-braided-jute-storage-basket',
      description: 'Set of 3 nested hand-stitched jute baskets for sustainable homeware and boutique interiors.',
      moq: 500,
      price_range: '$4.60 – $6.40 FOB',
    },
  ];

  for (const prod of demoProducts) {
    const factoryId = factoryIdBySlug.get(prod.factorySlug);
    if (!factoryId) continue;

    const { error } = await supabase.from('products').upsert(
      {
        factory_id: factoryId,
        industry_id: prod.industry_id,
        title: prod.title,
        slug: prod.slug,
        description: prod.description,
        images: [],
        moq: prod.moq,
        price_range: prod.price_range,
        status: 'published',
        is_demo: true,
      },
      { onConflict: 'slug' }
    );
    if (error) throw new Error(`Failed to upsert product ${prod.slug}: ${error.message}`);
  }

  // 3. Seed 3 DEMO RFQs
  const demoRfqs = [
    {
      reference_code: 'RFQ-DEMO0001',
      title: '[DEMO] 3,000 Heavyweight Organic Cotton Hoodies (Private Label)',
      industry_id: garmentsId,
      description:
        'DEMO RFQ — Seeking a LEED or GOTS verified Gazipur knitwear factory for 3 colors (1,000 pcs/color), 420 GSM French terry, custom woven neck and care labels.',
      target_price: 11.5,
      currency: 'USD',
      quantity: 3000,
      moq_flexibility: 'flexible',
      private_label: true,
      packaging_requirements: 'Recycled frosted polybags + 5-ply export cartons',
      certifications_needed: ['GOTS', 'OEKO-TEX', 'BSCI'],
      sample_needed: true,
      delivery_country_port: 'United Kingdom — Felixstowe Port',
      required_delivery_timeline: 'Within 75 days of sample approval',
      buyer_name: 'DEMO Oliver Bennett',
      buyer_company: 'Northshore Apparel Ltd (DEMO)',
      buyer_country: 'United Kingdom',
      buyer_email: 'demo-buyer-uk@example.com',
      buyer_phone: '+447700900101',
      buyer_website: 'https://example.com',
      referral_source: 'Google Search',
      consent_accepted: true,
      status: 'new',
      is_demo: true,
    },
    {
      reference_code: 'RFQ-DEMO0002',
      title: '[DEMO] 1,500 Vegetable-Tanned Leather Laptop Briefcases',
      industry_id: leatherId,
      description:
        'DEMO RFQ — Looking for an LWG-traceable Savar or Gazipur leather goods manufacturer for two SKUs (cognac and espresso brown) with brushed brass hardware.',
      target_price: 38.0,
      currency: 'EUR',
      quantity: 1500,
      moq_flexibility: 'strict',
      private_label: true,
      packaging_requirements: 'Cotton dust bag + individual export box',
      certifications_needed: ['LWG', 'SEDEX'],
      sample_needed: true,
      delivery_country_port: 'Germany — Hamburg Port',
      required_delivery_timeline: '60 days',
      buyer_name: 'DEMO Clara Hoffman',
      buyer_company: 'Rhein Craft Goods GmbH (DEMO)',
      buyer_country: 'Germany',
      buyer_email: 'demo-buyer-de@example.com',
      buyer_phone: '+491700000102',
      buyer_website: 'https://example.com',
      referral_source: 'LinkedIn',
      consent_accepted: true,
      status: 'reviewing',
      is_demo: true,
    },
    {
      reference_code: 'RFQ-DEMO0003',
      title: '[DEMO] 10,000 Custom Printed Jute Retail Tote Bags',
      industry_id: juteId,
      description:
        'DEMO RFQ — Annual supermarket eco-bag replenishment program. 2-color AZO-free logo print on both sides, laminated interior.',
      target_price: 1.75,
      currency: 'AUD',
      quantity: 10000,
      moq_flexibility: 'flexible',
      private_label: true,
      packaging_requirements: '100 bags per moisture-protected bale / carton',
      certifications_needed: ['ISO 9001'],
      sample_needed: true,
      delivery_country_port: 'Australia — Sydney Port Botany',
      required_delivery_timeline: '45 days',
      buyer_name: 'DEMO Liam Carter',
      buyer_company: 'Southern Cross Organics (DEMO)',
      buyer_country: 'Australia',
      buyer_email: 'demo-buyer-au@example.com',
      buyer_phone: '+61400000103',
      buyer_website: 'https://example.com',
      referral_source: 'Referral',
      consent_accepted: true,
      status: 'matched',
      is_demo: true,
    },
  ];

  for (const rfq of demoRfqs) {
    const { error } = await supabase
      .from('rfqs')
      .upsert(rfq, { onConflict: 'reference_code' });
    if (error) throw new Error(`Failed to upsert RFQ ${rfq.reference_code}: ${error.message}`);
  }

  // 4. Seed 5 SEO Blog Drafts (always marked 'draft' for admin review before publishing)
  const blogDrafts = [
    {
      title: 'How to Work with a Garment Sourcing Agent in Bangladesh (2026 Buyer Guide)',
      slug: 'garment-sourcing-agent-bangladesh-guide',
      target_keyword: 'garment sourcing agent Bangladesh',
      industry_id: garmentsId,
      excerpt:
        'Learn how an independent garment sourcing agent in Bangladesh verifies Gazipur and Dhaka factories, prevents unauthorized subcontracting, and protects quality from sample to shipment.',
      content: `## Why Overseas Brands Rely on an On-the-Ground Garment Sourcing Agent in Bangladesh

Bangladesh remains one of the world's most competitive destinations for knitwear, denim, sweaters, and woven apparel. Yet overseas buyers frequently encounter three hurdles when sourcing remotely: unverified brokers posing as direct factories, high minimum order quantities (MOQs), and opaque quality control during bulk production.

### 1. Physical Factory Verification Beats Online Profiles
A legitimate sourcing partner visits the production floor in Gazipur, Savar, or Narayanganj before introducing any supplier. Key checks include verifying active Trade Licences, export credentials, in-house sample rooms, and compliance certificates such as LEED, BSCI, SEDEX, WRAP, and OEKO-TEX.

### 2. Transparent Pricing & Non-Circumvention
Working through a clear commission structure (typically 3%–7% of FOB value) removes hidden markups and aligns incentives around on-time, defect-free delivery.

### 3. Next Steps
Ready to compare verified factory quotes? Submit a structured RFQ with your target GSM, quantity, and destination port to receive vetted options within 48 business hours.`,
      status: 'draft',
      is_demo: true,
    },
    {
      title: 'Choosing a Buying Agent in Dhaka: Compliance, Costs & Red Flags',
      slug: 'buying-agent-in-dhaka-checklist',
      target_keyword: 'buying agent in Dhaka',
      industry_id: garmentsId,
      excerpt:
        'A practical due-diligence checklist for international importers evaluating buying agents in Dhaka—covering Department of Textiles registration, L/C workflows, and factory transparency.',
      content: `## What Separates a Professional Buying Agent in Dhaka from an Unvetted Broker?

Dhaka and neighboring Gazipur host thousands of buying houses and independent agents. Knowing what questions to ask protects both your margin and your brand reputation.

### Core Credentials to Check
- **Local Presence Near Production Clusters:** Proximity to Gazipur, Ashulia, Tongi, and Narayanganj allows unannounced in-line inspections.
- **Documented Verification Checklist:** Ask for timestamped facility visit records and verifiable compliance certificates.
- **Clear Payment & Banking Standards:** Understand how irrevocable Letters of Credit (L/C) and Telegraphic Transfers (T/T) work under Bangladesh Bank guidelines.

*Draft note: Review and add your own real Gazipur/Dhaka visit photos before publishing.*`,
      status: 'draft',
      is_demo: true,
    },
    {
      title: 'Sourcing a Private Label Supplement Manufacturer in Bangladesh',
      slug: 'private-label-supplement-manufacturer-bangladesh',
      target_keyword: 'private label supplement manufacturer Bangladesh',
      industry_id: null,
      excerpt:
        'Explore Bangladesh’s rapidly growing GMP-certified pharmaceutical and nutraceutical manufacturing hub in Gazipur, Tongi, and Savar for private-label wellness brands.',
      content: `## Bangladesh’s Emerging Nutraceutical & Private-Label Supplement Capability

While Bangladesh is globally famous for apparel, its pharmaceutical and herbal wellness sector meets roughly 98% of domestic demand and exports to over 150 countries.

### What to Verify Before Contracting a Nutraceutical Manufacturer
1. **GMP & Regulatory Standing:** Confirm active GMP standards and DGDA licensing.
2. **Packaging & Stability Testing:** Check blister packing, HDPE bottling, desiccant controls, and shelf-life documentation for your destination country.
3. **Labeling & Import Compliance:** Ensure ingredient panels align with UK, EU, US FDA, or GCC dietary supplement rules before bulk production.

*Draft note: Review with local pharma/nutraceutical partner specs before publishing.*`,
      status: 'draft',
      is_demo: true,
    },
    {
      title: 'How to Choose a Garment Factory in Bangladesh Without Flying There First',
      slug: 'how-to-choose-a-garment-factory-in-bangladesh',
      target_keyword: 'how to choose a garment factory in Bangladesh',
      industry_id: garmentsId,
      excerpt:
        'Step-by-step framework to shortlist, audit, sample, and contract the right Bangladesh apparel manufacturer for your brand’s volume and compliance standards.',
      content: `## 5-Step Framework for Selecting the Right Bangladesh Garment Factory

### Step 1: Match Your Product Category to the Right Cluster
- **Gazipur & Konabari:** Vertically integrated knitwear, fleece, sweaters, and composite mills.
- **Savar & Ashulia:** Export woven shirts, trousers, outerwear, and denim.
- **Narayanganj:** Flexible knitwear SMEs and specialized dyeing units.

### Step 2: Confirm Realistic MOQ Alignment
Never force a 400-piece order into a 5,000-piece production line—your order will sit at the back of the queue. Match your volume to a factory whose line size fits your brand.

### Step 3: Require Pre-Production Samples & AQL Inspection
Always sign off on a sealed pre-production (PP) sample and book an AQL 2.5 pre-shipment inspection before releasing final L/C or balance payment.`,
      status: 'draft',
      is_demo: true,
    },
    {
      title: 'MOQ and Lead Time in Bangladesh Manufacturing: Realistic Benchmarks by Industry',
      slug: 'moq-and-lead-time-in-bangladesh',
      target_keyword: 'MOQ and lead time in Bangladesh',
      industry_id: garmentsId,
      excerpt:
        'Honest 2026 benchmarks for Minimum Order Quantities and production lead times across Bangladesh knitwear, woven apparel, leather goods, jute bags, and ceramics.',
      content: `## Realistic MOQ and Lead Time Benchmarks in Bangladesh

Setting realistic production calendars avoids missed retail launches and air-freight emergencies.

| Sector | Typical SME-Friendly MOQ | Standard Production Lead Time |
| :--- | :--- | :--- |
| Knitwear (Stock Fabric) | 300 – 500 pcs / style | 40 – 55 days |
| Knitwear (Custom Dyed) | 1,000 – 2,000 pcs / color | 60 – 75 days |
| Woven & Denim Apparel | 800 – 1,500 pcs / style | 60 – 90 days |
| Leather Bags & Small Goods | 200 – 500 units | 40 – 60 days |
| Diversified Jute Bags | 500 – 1,000 pcs | 30 – 45 days |

### Plan Around Port & Transit Buffers
Always add 7–10 days for Chattogram port handling and container loading plus ocean transit time to Europe, North America, or Australia.`,
      status: 'draft',
      is_demo: true,
    },
  ];

  for (const post of blogDrafts) {
    const { error } = await supabase
      .from('blog_posts')
      .upsert(post, { onConflict: 'slug' });
    if (error) throw new Error(`Failed to upsert blog draft ${post.slug}: ${error.message}`);
  }

  console.log('Done! Seeded 6 DEMO factories, 10 DEMO products, 3 DEMO RFQs, and 5 SEO blog drafts.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
