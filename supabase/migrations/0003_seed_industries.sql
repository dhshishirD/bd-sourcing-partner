-- 0003_seed_industries.sql
-- Seeds the 12 core Bangladesh export industries and initial FAQs

insert into public.industries (name, slug, short_description, seo_content, icon_name, display_order, is_active)
values
  (
    'Garments & Knitwear',
    'garments-knitwear',
    'Export-ready knitwear, woven apparel, denim, activewear, and sweaters from verified Gazipur, Savar, and Narayanganj factories.',
    'Bangladesh is the world''s second-largest apparel exporter, anchored by vertically integrated composite mills in Gazipur, knitwear hubs in Narayanganj, and compliant woven factories in Savar and Ashulia. Through our on-site verification team, overseas brands access LEED-certified, BSCI, SEDEX, WRAP, and OEKO-TEX compliant manufacturers with transparent MOQ ranges, sample development, and in-line quality control.',
    'Shirt',
    1,
    true
  ),
  (
    'Home Textiles',
    'home-textiles',
    'Bed linen, terry towels, curtains, kitchen textiles, and hotel-grade cotton goods manufactured to EU and North American standards.',
    'Bangladesh''s home textile sector combines high-grade local spinning and weaving capacity with competitive FOB pricing for hospitality groups, retail chains, and private-label e-commerce brands. We verify dye-house compliance, GSM consistency, shrinkage testing, and OEKO-TEX or GOTS organic cotton documentation.',
    'BedDouble',
    2,
    true
  ),
  (
    'Pharma & Nutraceuticals',
    'pharma-nutraceuticals',
    'Contract manufacturing and private-label dietary supplements, vitamins, herbal formulations, and finished pharmaceutical products.',
    'Bangladesh manufactures over 98% of its domestic medicine demand and exports pharmaceuticals to more than 150 countries. Clustered around Gazipur, Tongi, and the Savar API zone, verified GMP-compliant facilities support private-label nutraceuticals, capsules, tablets, and herbal wellness lines with rigorous regulatory documentation.',
    'Pill',
    3,
    true
  ),
  (
    'Leather & Footwear',
    'leather-footwear',
    'Finished leather bags, wallets, belts, dress shoes, and athletic footwear from vetted Gazipur and Savar export units.',
    'Supported by domestic hide availability and modern footwear assembly plants in Gazipur and Narayanganj, Bangladesh''s leather goods and footwear exporters supply major European, Japanese, and North American labels. We inspect tannery traceability, stitch quality, sole bonding tests, and compliance standards prior to introduction.',
    'Briefcase',
    4,
    true
  ),
  (
    'Jute Products',
    'jute-products',
    'Sustainable jute shopping bags, woven rugs, home storage baskets, geo-textiles, and eco-friendly corporate packaging.',
    'As the world''s leading exporter of golden fiber, Bangladesh produces scalable, biodegradable alternatives to single-use plastics. Our verified jute workshops and export mills in Narayanganj, Dhaka, and Faridpur deliver custom screen-printed tote bags, braided home decor, and laminated retail packaging for EU, UK, and Australian markets.',
    'Leaf',
    5,
    true
  ),
  (
    'Frozen Food & Agro',
    'frozen-food-agro',
    'Export-grade frozen seafood, processed agro foods, spices, snacks, and dry grocery lines with HACCP and Halal compliance.',
    'Bangladesh''s agro-processing and frozen food exporters serve international retail and foodservice distributors with strict cold-chain management, HACCP, ISO 22000, and Halal certifications. We verify plant hygiene, export registration, and packaging compliance for destination customs.',
    'Wheat',
    6,
    true
  ),
  (
    'Ceramics',
    'ceramics',
    'Porcelain and bone china tableware, hospitality dinnerware, mugs, and decorative ceramics built for global retail and HoReCa.',
    'Bangladeshi tableware ceramic plants in Gazipur and Narayanganj are globally recognized for bright whiteness, thermal shock durability, and lead-free glazes—making them a strong alternative to European and Chinese porcelain. We connect buyers directly with export kilns supporting custom decals and retail packaging.',
    'Coffee',
    7,
    true
  ),
  (
    'Plastics & Packaging',
    'plastics-packaging',
    'Corrugated export cartons, polybags, flexible pouches, injection-molded containers, hangtags, and sustainable retail packaging.',
    'Built originally to support billions of dollars in garment exports, Bangladesh''s packaging and plastics industry offers reliable, cost-effective corrugated boxes, recycled polybags, woven labels, rigid gift boxes, and food-grade containers with fast domestic turnaround.',
    'Package',
    8,
    true
  ),
  (
    'Light Engineering',
    'light-engineering',
    'Precision metal components, bicycles, fasteners, castings, electrical fittings, and custom industrial hardware.',
    'From export bicycle assembly to custom sheet-metal fabrication and CNC-machined spare parts, Bangladesh''s light engineering clusters in Gazipur, Bogura, and Dhaka deliver reliable manufacturing for industrial importers looking to diversify their Asian supply chain.',
    'Wrench',
    9,
    true
  ),
  (
    'Furniture',
    'furniture',
    'Solid wood, engineered timber, cane, rattan, and flat-pack commercial furniture crafted for residential and hospitality buyers.',
    'Modernized woodworking factories in Dhaka and Gazipur combine skilled craftsmanship with kiln-dried timber processing and flat-pack export packaging. We verify wood moisture controls, finish durability, and container-loading standards.',
    'Armchair',
    10,
    true
  ),
  (
    'Cosmetics & Herbal',
    'cosmetics-herbal',
    'Private-label skincare, natural soaps, hair oils, botanical extracts, and personal care formulations.',
    'Leveraging South Asian botanical ingredients and GMP-aligned contract filling plants, Bangladesh''s cosmetics and herbal manufacturers support emerging beauty and wellness brands with low-to-mid MOQ private-label production and custom bottling.',
    'Sparkles',
    11,
    true
  ),
  (
    'Handicrafts',
    'handicrafts',
    'Artisan-made seagrass baskets, nakshi kantha textiles, terracotta, bamboo homewares, and fair-trade lifestyle collections.',
    'Ethical home-decor and boutique retailers worldwide source handmade seagrass, bamboo, cane, and hand-embroidered textiles from verified Bangladeshi export cooperatives. We ensure consistent sizing, moisture-safe export packing, and fair-trade compliance.',
    'Palette',
    12,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  seo_content = excluded.seo_content,
  icon_name = excluded.icon_name,
  display_order = excluded.display_order;

-- Seed initial FAQs
insert into public.faqs (question, answer, category, display_order, is_published)
values
  (
    'How do you verify factories in Bangladesh?',
    'Every factory is physically visited by our local team based in Gazipur and Dhaka before receiving a Verified badge. We check the active Trade Licence, inspect production lines and sample rooms, photograph the facility, and verify relevant compliance certificates (such as LEED, BSCI, SEDEX, WRAP, OEKO-TEX, ISO, or GMP).',
    'Verification',
    1,
    true
  ),
  (
    'Why are factory phone numbers and emails hidden on public profiles?',
    'We protect direct factory contact details publicly to prevent unverified brokering, safeguard factory privacy, and ensure every commercial introduction is backed by clear non-circumvention and quality oversight. Once your RFQ is reviewed and matched, all communication and quotes flow transparently through our platform.',
    'Platform',
    2,
    true
  ),
  (
    'What is the typical Minimum Order Quantity (MOQ) in Bangladesh?',
    'MOQs depend on the industry and fabric or material type. While large composite garment factories often require 1,500 to 3,000+ pieces per style, we specifically curate export-ready factories offering flexible MOQs starting from 300 to 1,000 units for growing international brands.',
    'Sourcing',
    3,
    true
  ),
  (
    'How does pricing and commission work?',
    'Submitting an RFQ and receiving initial matched factory quotes is free for qualified buyers. When you proceed with production, we operate on a transparent agency commission (typically 3%–7% of FOB order value, agreed in writing upfront) or fixed fees for standalone services like physical factory audits, sample consolidation, and pre-shipment AQL quality inspections.',
    'Pricing',
    4,
    true
  ),
  (
    'Do you handle payments between buyers and factories?',
    'No. In this version of the platform, buyers pay factories directly through standard international banking channels such as an irrevocable Letter of Credit (L/C) or Telegraphic Transfer (T/T) under agreed commercial terms. We assist with verifying commercial paperwork and coordinating pre-shipment inspection.',
    'Payments',
    5,
    true
  ),
  (
    'Can I request product samples before placing a bulk order?',
    'Yes. Indicate that you need a sample in Step 2 of our RFQ form. We coordinate prototype or pre-production samples with matched factories, inspect them in Dhaka/Gazipur, and arrange consolidated international courier dispatch (DHL/FedEx) at actual cost.',
    'Sourcing',
    6,
    true
  ),
  (
    'What are typical production lead times in Bangladesh?',
    'Standard lead times range from 45 to 90 days for knitwear and woven apparel (depending on whether stock fabric or custom dyeing is required), and 30 to 60 days for jute, leather goods, packaging, and ceramics. We always provide realistic timelines including port and customs buffers.',
    'Logistics',
    7,
    true
  ),
  (
    'Can you inspect a factory I already found myself?',
    'Yes. Even if you discovered a supplier independently, you can book our standalone On-Site Factory Verification Visit or Pre-Shipment QC Inspection in Gazipur, Dhaka, Savar, Narayanganj, or Chattogram through our Services page.',
    'Services',
    8,
    true
  )
on conflict do nothing;
