const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

const sampleCategories = [
  {
    name: 'Electronics & Gadgets',
    slug: 'electronics',
    icon: 'fa-laptop-code',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80',
    description: 'Cutting-edge laptops, smart devices, 4K displays and next-gen tech essentials.'
  },
  {
    name: 'Audio & Sound',
    slug: 'audio',
    icon: 'fa-headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    description: 'Immersive noise-cancelling headphones, spatial soundbars & pro studio audio gear.'
  },
  {
    name: 'Fashion & Luxury',
    slug: 'fashion',
    icon: 'fa-shirt',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80',
    description: 'Designer apparel, precision chronographs, premium leather accessories and footwear.'
  },
  {
    name: 'Smart Home & Living',
    slug: 'home-living',
    icon: 'fa-house-signal',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
    description: 'Automated robot vacuums, artisan barista coffee makers and connected smart home tech.'
  },
  {
    name: 'Gaming & Esports',
    slug: 'gaming',
    icon: 'fa-gamepad',
    image: 'https://images.unsplash.com/photo-1612287233285-352ecb9d09c2?auto=format&fit=crop&w=600&q=80',
    description: 'High-performance mechanical keyboards, ultra-fast gaming mice and VR headsets.'
  },
  {
    name: 'Beauty & Wellness',
    slug: 'beauty-wellness',
    icon: 'fa-spa',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
    description: 'Sonic skincare devices, ionic hair styling tools and daily wellness essentials.'
  }
];

const sampleProducts = [
  // 1. Electronics
  {
    title: 'AuraBook Pro 16" M3 Max Ultra-Slim Laptop',
    slug: 'aurabook-pro-16-m3-max',
    brand: 'AuraTech',
    category_slug: 'electronics',
    price: 1899.99,
    original_price: 2199.99,
    discount_percent: 14,
    rating: 4.9,
    review_count: 342,
    stock: 14,
    badge: 'Overall Pick',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Save $300 (14% off)',
    description: 'Engineered for power users, creators, and developers. Features the blazing fast 16-core CPU, 40-core GPU, Liquid Retina XDR 120Hz ProMotion display, and up to 22 hours of battery life.',
    features_json: JSON.stringify([
      '16.2-inch Liquid Retina XDR display with 1600 nits peak brightness and ProMotion 120Hz',
      'Unified 36GB high-bandwidth memory and lightning-fast 1TB NVMe PCIe 4.0 SSD',
      'Advanced thermal architecture delivering peak sustained performance whisper-quietly',
      'Studio-grade 3-microphone array with beamforming & 6-speaker spatial audio system with force-cancelling woofers',
      'Comprehensive connectivity: 3x Thunderbolt 4 ports, HDMI 2.1, SDXC card slot, MagSafe 3 fast charging'
    ]),
    specs_json: JSON.stringify({
      'Processor': 'Aura-Octa M3 Max (16-Core)',
      'Display': '16.2-inch Mini-LED 3456 x 2234',
      'RAM': '36GB Unified LPDDR5X',
      'Storage': '1TB NVMe Gen4 SSD',
      'Battery Life': 'Up to 22 Hours',
      'Weight': '4.7 lbs (2.13 kg)',
      'Warranty': '2-Year Manufacturer Warranty'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'storage_color',
      colors: [
        { name: 'Space Titanium', code: '#3a3d40', inStock: true },
        { name: 'Midnight Obsidian', code: '#1a1f2c', inStock: true },
        { name: 'Silver Starlight', code: '#e2e8f0', inStock: true }
      ],
      sizes: [
        { label: '512GB SSD / 18GB RAM', priceDelta: -250 },
        { label: '1TB SSD / 36GB RAM (Default)', priceDelta: 0 },
        { label: '2TB SSD / 64GB RAM', priceDelta: 450 }
      ]
    })
  },
  {
    title: 'Horizon Vision 4K Ultra-Wide 34" Curved Studio Monitor',
    slug: 'horizon-vision-4k-ultrawide-34',
    brand: 'ViewSonic Pro',
    category_slug: 'electronics',
    price: 649.99,
    original_price: 799.99,
    discount_percent: 19,
    rating: 4.8,
    review_count: 189,
    stock: 9,
    badge: 'Limited Deal',
    is_bestseller: 0,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Limited Time Deal - 19% Off',
    description: 'Elevate your workspace with a breathtaking 34-inch 1800R curved Nano-IPS panel featuring 98% DCI-P3 color accuracy, 165Hz refresh rate, USB-C 90W single-cable power delivery, and built-in KVM switch.',
    features_json: JSON.stringify([
      '34-inch WQHD (3440 x 1440) Nano-IPS curved display with HDR600 certification',
      'USB-C 90W single-cable connectivity for video, data transfer, and laptop charging',
      'Built-in dual-host KVM switch for effortless switching between work laptop and gaming PC',
      '165Hz refresh rate with 1ms GtG response time and AMD FreeSync Premium Pro',
      'Ergonomic stand with tilt, swivel, and 130mm height adjustment'
    ]),
    specs_json: JSON.stringify({
      'Screen Size': '34-inch Curved (1800R)',
      'Resolution': '3440 x 1440 UWQHD',
      'Refresh Rate': '165Hz',
      'Color Gamut': '98% DCI-P3 / 100% sRGB',
      'Ports': '1x USB-C (90W PD), 2x HDMI 2.1, 1x DP 1.4, 4x USB-A 3.2',
      'VESA Mount': '100 x 100 mm'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'sizes',
      sizes: [
        { label: '27-inch Flat 4K (60Hz)', priceDelta: -220 },
        { label: '34-inch Curved 165Hz (Default)', priceDelta: 0 },
        { label: '40-inch Curved 5K2K', priceDelta: 580 }
      ]
    })
  },
  {
    title: 'Zenith Apex Ultra Smartwatch with Sapphire Crystal & Titanium Case',
    slug: 'zenith-apex-ultra-smartwatch',
    brand: 'Zenith Tech',
    category_slug: 'electronics',
    price: 379.99,
    original_price: 449.99,
    discount_percent: 15,
    rating: 4.7,
    review_count: 412,
    stock: 22,
    badge: 'Amazon Choice',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 0,
    deal_text: null,
    description: 'Precision crafted aerospace-grade titanium smartwatch with always-on 3000 nits sapphire AMOLED display, dual-frequency multi-band GPS, 100m water resistance, and advanced ECG / blood oxygen health metrics.',
    features_json: JSON.stringify([
      'Aerospace titanium case with raised sapphire crystal bezel for extreme rugged durability',
      'Dual-frequency L1 + L5 GPS for pinpoint accuracy in dense city canyons and deep wilderness',
      'Continuous ECG, 24/7 heart rate, SpO2, sleep staging, and skin temperature sensors',
      'Up to 7 days battery in typical smart mode, 60 hours in continuous outdoor GPS tracking mode',
      'Dive-certified EN13319 water resistance up to 100 meters with real-time depth gauge'
    ]),
    specs_json: JSON.stringify({
      'Case Size': '49mm Grade 5 Titanium',
      'Display': '1.96-inch Always-On AMOLED (3000 Nits)',
      'Water Resistance': '100m / 10 ATM Diving Certified',
      'Battery': '7 Days Typical Use',
      'Connectivity': 'Bluetooth 5.3, Dual-Band Wi-Fi, NFC'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'color_band',
      colors: [
        { name: 'Titanium Grey / Alpine Orange', code: '#f97316', inStock: true },
        { name: 'Midnight Stealth Black', code: '#18181b', inStock: true },
        { name: 'Oceanic Deep Blue', code: '#0284c7', inStock: true }
      ]
    })
  },
  {
    title: 'SkyFly Pro 4K HDR Foldable Quadcopter Drone',
    slug: 'skyfly-pro-4k-hdr-drone',
    brand: 'AeroDynamics',
    category_slug: 'electronics',
    price: 499.99,
    original_price: 599.99,
    discount_percent: 17,
    rating: 4.6,
    review_count: 145,
    stock: 8,
    badge: 'Popular',
    is_bestseller: 0,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Save $100 with Prime Coupon',
    description: 'Compact 249g regulation-friendly drone featuring a 1/1.3-inch CMOS sensor, 4K/60fps HDR video, 3-axis mechanical gimbal, omnidirectional obstacle sensing, and 38-minute max flight time.',
    features_json: JSON.stringify([
      'Sub-249g ultra-lightweight and foldable design requires no registration in most regions',
      '1/1.3-inch sensor with f/1.7 aperture and dual native ISO for crisp low-light aerial captures',
      'Omnidirectional obstacle avoidance system with 3D APAS vision sensing algorithms',
      'Up to 15km FHD video transmission with anti-interference OcuSync 4.0 technology',
      'True Vertical Shooting mode optimized for high-res social media video creation'
    ]),
    specs_json: JSON.stringify({
      'Weight': '< 249 g',
      'Camera': '48MP 1/1.3-inch CMOS Sensor',
      'Max Video': '4K at 60fps HDR / 4K at 100fps Slow-Mo',
      'Flight Time': '38 Minutes per Battery',
      'Transmission Range': 'Up to 15 km (FCC)'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'combo',
      sizes: [
        { label: 'Standard Pack (1 Battery)', priceDelta: 0 },
        { label: 'Fly More Combo (3 Batteries + Hub + Case)', priceDelta: 160 }
      ]
    })
  },

  // 2. Audio & Sound
  {
    title: 'AuraSound Spatial ANC Wireless Noise-Cancelling Headphones',
    slug: 'aurasound-spatial-anc-headphones',
    brand: 'AuraSound',
    category_slug: 'audio',
    price: 299.99,
    original_price: 379.99,
    discount_percent: 21,
    rating: 4.9,
    review_count: 852,
    stock: 35,
    badge: 'Best Seller',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Deal of the Day: 21% Off',
    description: 'Experience pure acoustic mastery with hybrid active noise cancellation, custom 40mm beryllium drivers, head-tracking spatial audio, luxurious memory foam ear cushions, and 50 hours of wireless playback.',
    features_json: JSON.stringify([
      'Adaptive Hybrid ANC with transparent ambient awareness mode using 8 high-precision microphones',
      'Custom 40mm Beryllium-coated dynamic drivers tuned for audiophile-grade high-fidelity sound',
      '360° Spatial Audio with dynamic head tracking for cinema-grade soundstage experience',
      '50-hour battery life with ANC enabled; 10-minute USB-C fast charge delivers 6 hours of music',
      'Multipoint Bluetooth 5.3 connection allows seamless switching between phone and laptop'
    ]),
    specs_json: JSON.stringify({
      'Driver Size': '40mm Custom Beryllium Diaphragm',
      'Frequency Response': '10Hz - 45,000Hz (Hi-Res Audio Certified)',
      'Battery Life': '50 Hours (ANC On) / 70 Hours (ANC Off)',
      'Weight': '250g (8.8 oz)',
      'Codecs': 'LDAC, aptX Adaptive, AAC, SBC'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Obsidian Matte Black', code: '#1c1917', inStock: true },
        { name: 'Desert Sand Khaki', code: '#d7c4a7', inStock: true },
        { name: 'Nordic Silver White', code: '#f1f5f9', inStock: true },
        { name: 'Midnight Navy', code: '#1e3a8a', inStock: true }
      ]
    })
  },
  {
    title: 'PulsePro True Wireless Hi-Fi Earbuds with Wireless Charging',
    slug: 'pulsepro-true-wireless-earbuds',
    brand: 'PulseAudio',
    category_slug: 'audio',
    price: 149.99,
    original_price: 199.99,
    discount_percent: 25,
    rating: 4.7,
    review_count: 531,
    stock: 40,
    badge: 'Amazon Choice',
    is_bestseller: 1,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Save $50 (25% off)',
    description: 'Pocket-sized audio perfection. Dual coaxial drivers, AI-powered crystal call clarity, IPX7 waterproof rating, Qi wireless fast-charging case, and 36 hours total battery playtime.',
    features_json: JSON.stringify([
      'Dual dynamic driver architecture delivers rich sub-bass and sparkling clear treble',
      'Active Noise Cancellation up to 45dB with intelligent wind noise reduction algorithms',
      '6 beamforming microphones with AI deep neural network noise suppression for calls',
      'IPX7 water and sweat resistance withstands intense workouts and heavy rain',
      'Qi wireless charging case + fast USB-C charging giving 8h single charge / 36h total'
    ]),
    specs_json: JSON.stringify({
      'Driver Type': '11mm Woofer + 6mm Planar Tweeter',
      'Waterproof Rating': 'IPX7',
      'Battery Life': '8.5h per bud / 36h total with case',
      'Weight': '4.8g per earbud',
      'Bluetooth': 'Version 5.4 with Low Latency Gaming Mode'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Glacier Pearl White', code: '#f8fafc', inStock: true },
        { name: 'Graphite Carbon Black', code: '#09090b', inStock: true },
        { name: 'Sage Green', code: '#4d7c0f', inStock: true }
      ]
    })
  },
  {
    title: 'Sonora Atmos 5.1.2 Spatial Home Cinema Soundbar System',
    slug: 'sonora-atmos-512-soundbar-system',
    brand: 'Sonora Audio',
    category_slug: 'audio',
    price: 549.99,
    original_price: 699.99,
    discount_percent: 21,
    rating: 4.8,
    review_count: 214,
    stock: 11,
    badge: 'Limited Deal',
    is_bestseller: 0,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Special Prime Member Discount',
    description: 'Transform your living room into a private Dolby Atmos cinema. 11 precision-engineered drivers including up-firing height channels, 8-inch wireless subwoofer, and HDMI eARC passthrough.',
    features_json: JSON.stringify([
      'Dolby Atmos & DTS:X 3D spatial surround sound with dedicated up-firing atmospheric drivers',
      'High-excursion 8-inch wireless downward-firing subwoofer delivering bone-rattling 35Hz sub-bass',
      'Dedicated central channel with VoiceClear dialogue enhancement algorithm',
      'HDMI eARC 4K 120Hz Dolby Vision HDR passthrough with zero latency for gaming & cinema',
      'AirPlay 2, Spotify Connect, and Bluetooth 5.3 wireless streaming support'
    ]),
    specs_json: JSON.stringify({
      'Total Output Power': '520W Peak (260W RMS)',
      'Channels': '5.1.2 Surround Configuration',
      'Subwoofer': '8-inch Ported Wireless Enclosure',
      'Inputs': 'HDMI eARC, Optical, AUX, Bluetooth, Wi-Fi',
      'Dimensions': 'Soundbar: 40" x 3.2" x 4.5"'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'standard',
      sizes: [{ label: 'Standard 5.1.2 System', priceDelta: 0 }]
    })
  },

  // 3. Fashion & Luxury
  {
    title: 'Vanguard Chrono Automatic Chronograph Sapphire Watch',
    slug: 'vanguard-chrono-automatic-watch',
    brand: 'Vanguard Horology',
    category_slug: 'fashion',
    price: 349.99,
    original_price: 499.99,
    discount_percent: 30,
    rating: 4.9,
    review_count: 278,
    stock: 15,
    badge: 'Best Seller',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Save 30% Today',
    description: 'An iconic timepiece crafted with 316L surgical stainless steel, Swiss-inspired automatic movement with exhibition case back, double-domed anti-reflective sapphire crystal, and genuine Italian Horween leather strap.',
    features_json: JSON.stringify([
      'Self-winding mechanical automatic movement with 42-hour power reserve and 28,800 bph beat rate',
      'Double-domed anti-reflective scratch-proof sapphire crystal glass on front and exhibition case back',
      'Hand-finished 316L surgical stainless steel case with dual-polished and brushed chamfers',
      'Super-LumiNova BGW9 luminous hands and indices for effortless low-light legibility',
      '100m / 10 ATM water resistance with screw-down crown and engraved rotor'
    ]),
    specs_json: JSON.stringify({
      'Case Diameter': '41mm',
      'Case Thickness': '12.4mm',
      'Band Width': '20mm Genuine Italian Leather',
      'Water Resistance': '100m / 10 ATM',
      'Movement': 'Japanese Miyota 9015 High-Beat Automatic'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1547996160-71dfa63582d8?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Sunburst Emerald Green & Cognac Strap', code: '#065f46', inStock: true },
        { name: 'Midnight Royal Blue & Dark Navy Strap', code: '#1e3a8a', inStock: true },
        { name: 'Onyx Black & Stainless Steel Mesh Bracelet', code: '#18181b', inStock: true }
      ]
    })
  },
  {
    title: 'Heritage Full-Grain Leather Weekender Duffel Bag',
    slug: 'heritage-full-grain-leather-duffel',
    brand: 'Nomad Goods',
    category_slug: 'fashion',
    price: 189.99,
    original_price: 249.99,
    discount_percent: 24,
    rating: 4.8,
    review_count: 196,
    stock: 18,
    badge: 'Popular',
    is_bestseller: 0,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Limited Time Deal',
    description: 'Handcrafted from 100% thick vegetable-tanned full-grain leather. Features heavy-duty YKK brass zippers, padded 16-inch laptop compartment, water-resistant interior lining, and ventilated shoe compartment.',
    features_json: JSON.stringify([
      'Thick full-grain vegetable tanned cowhide leather that develops a rich natural patina over time',
      'Dedicated zippered shoe and laundry compartment with waterproof lining and breathable brass grommets',
      'Padded shock-absorbing sleeve fits laptops and tablets up to 16 inches',
      'Solid antique brass hardware, reinforced stress point stitching, and heavy-duty YKK zippers',
      'TSA carry-on compliant dimensions with detachable padded ergonomic shoulder strap'
    ]),
    specs_json: JSON.stringify({
      'Dimensions': '22" x 12" x 11" (52L Capacity)',
      'Material': '100% Full-Grain Waxed Cowhide Leather',
      'Weight': '4.1 lbs (1.85 kg)',
      'Carry-On': 'TSA Approved Overhead Bin Compliant'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Vintage Chestnut Brown', code: '#78350f', inStock: true },
        { name: 'Obsidian Black Waxed Leather', code: '#171717', inStock: true },
        { name: 'Tuscan Tan', code: '#b45309', inStock: true }
      ]
    })
  },
  {
    title: 'AeroFlex Carbon-Fiber Polarized Sunglasses',
    slug: 'aeroflex-carbon-fiber-polarized-sunglasses',
    brand: 'Apex Optics',
    category_slug: 'fashion',
    price: 89.99,
    original_price: 129.99,
    discount_percent: 31,
    rating: 4.7,
    review_count: 388,
    stock: 50,
    badge: 'Best Seller',
    is_bestseller: 1,
    is_featured: 0,
    is_deal: 1,
    deal_text: '31% Off Deal',
    description: 'Ultra-lightweight real 3K carbon-fiber temple arms paired with TAC HD 9-layer polarized lenses delivering 100% UVA/UVB protection, zero glare reflection, and hydrophobic smudge-resistant coating.',
    features_json: JSON.stringify([
      'Featherweight 21-gram aerospace carbon fiber and magnesium-aluminum composite frame',
      '9-layer polarized Triacetate Cellulose (TAC) lenses eliminating 99.9% of glare and reflective distortion',
      'UV400 full optical protection filtering out 100% of UVA, UVB, and harmful blue light up to 400nm',
      'Hydrophobic and oleophobic lens coating actively repels water droplets, sweat, and fingerprints',
      'Flexible spring hinges engineered and tested for 50,000+ open-close cycles'
    ]),
    specs_json: JSON.stringify({
      'Lens Width': '58mm',
      'Bridge Width': '16mm',
      'Temple Length': '142mm',
      'Weight': '21 grams',
      'Included': 'Carbon style hard case, microfiber cloth, polarized test card'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'lens_color',
      colors: [
        { name: 'Stealth Black Frame / Gunmetal Grey Polarized', code: '#27272a', inStock: true },
        { name: 'Carbon Fiber / Ice Sapphire Mirror Polarized', code: '#0284c7', inStock: true },
        { name: 'Matte Tortoise / Warm Bronze Polarized', code: '#92400e', inStock: true }
      ]
    })
  },

  // 4. Smart Home & Living
  {
    title: 'RoboClean Master X9 LiDAR Robot Vacuum & Mop with Auto-Empty Dock',
    slug: 'roboclean-master-x9-robot-vacuum',
    brand: 'NeuraHome',
    category_slug: 'home-living',
    price: 699.99,
    original_price: 949.99,
    discount_percent: 26,
    rating: 4.8,
    review_count: 462,
    stock: 12,
    badge: 'Overall Pick',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Save $250 with Prime Exclusive Deal',
    description: 'The ultimate hands-free home cleaning robot. 8000Pa hyper suction, 3D structured light AI obstacle avoidance, dual sonic pressurized spinning mops, and a 60-day self-emptying and mop-washing base station.',
    features_json: JSON.stringify([
      'All-In-One Base Station: Automatically empties dust, washes mops with 50°C hot water, and heat-dries pads',
      'HyperSuction 8000Pa powerhouse motor effortlessly lifts deep pet hair and debris from thick carpets',
      'Dual Spinning Sonic Mops apply 1.5kg downward pressure at 200 RPM for stubborn dried stains',
      'Smart Ultrasonic Carpet Detection automatically lifts mop pads 12mm to keep carpets pristine dry',
      'LiDAR 4.0 Navigation + RGB AI 3D structured light camera identifies 40+ types of floor obstacles'
    ]),
    specs_json: JSON.stringify({
      'Suction Power': '8000 Pascals',
      'Battery Capacity': '5200mAh (Up to 180 mins)',
      'Dust Bag Capacity': '3.2L (60 Days Hands-Free)',
      'Clean/Dirty Water Tank': '4L / 3.5L',
      'App Control': 'iOS, Android, Alexa, Google Assistant'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Pure Pearl White', code: '#f8fafc', inStock: true },
        { name: 'Obsidian Space Grey', code: '#334155', inStock: true }
      ]
    })
  },
  {
    title: 'BaristaTouch Pro Automatic Espresso Machine & Dual Boiler',
    slug: 'baristatouch-pro-espresso-machine',
    brand: 'CaféArtisan',
    category_slug: 'home-living',
    price: 799.99,
    original_price: 999.99,
    discount_percent: 20,
    rating: 4.9,
    review_count: 310,
    stock: 7,
    badge: 'Amazon Choice',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: '20% Limited Time Offer',
    description: 'Third-wave specialty espresso at home. Features an integrated precision conical burr grinder with 30 grind steps, dual PID thermocoil boilers, intuitive high-res color touchscreen, and automatic microfoam milk texturing.',
    features_json: JSON.stringify([
      'Color Touchscreen Swipe-and-Select interface with 8 pre-programmed café drinks & 8 customizable profiles',
      'Dual Stainless Steel Boilers allow simultaneous espresso extraction and instant milk steaming',
      'Precision Conical Burr Grinder with 30 calibrated fineness settings and dose-controlled grinding',
      'Commercial 58mm stainless steel portafilter with 19-22 gram basket for rich, full-bodied flavors',
      'Auto-MilQ technology automatically delivers silky microfoam calibrated for dairy, oat, almond, and soy milk'
    ]),
    specs_json: JSON.stringify({
      'Pump Pressure': '15 Bar Italian High-Pressure Pump',
      'Water Reservoir': '2.5 Liters (84 oz) with Filter',
      'Bean Hopper': '250g Airtight Hopper',
      'Heating System': 'Dual PID Thermocoil (3-Second Startup)',
      'Dimensions': '13.5" x 12.5" x 16"'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'finish',
      colors: [
        { name: 'Brushed Stainless Steel', code: '#cbd5e1', inStock: true },
        { name: 'Matte Black Truffle', code: '#18181b', inStock: true },
        { name: 'Royal Damson Brass Accent', code: '#475569', inStock: true }
      ]
    })
  },
  {
    title: 'AuraGlow Smart Ambient Floor Lamp with Matter & Dynamic Sync',
    slug: 'auraglow-smart-ambient-lamp',
    brand: 'Lumina Smart',
    category_slug: 'home-living',
    price: 119.99,
    original_price: 159.99,
    discount_percent: 25,
    rating: 4.6,
    review_count: 245,
    stock: 28,
    badge: 'Popular',
    is_bestseller: 0,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Save $40 with Coupon',
    description: 'Sleek minimalist aluminum corner floor lamp featuring 16 million colors, 300+ dynamic gradient lighting scenes, music beat sync with built-in high-sensitivity microphone, and Apple Home/Matter compatibility.',
    features_json: JSON.stringify([
      '16 Million RGBIC vibrant colors with independent segment control for fluid multicolor light chases',
      'Built-in ultra-responsive acoustic mic synchronizes illumination seamlessly with music and gaming audio',
      'Matter-certified: Works natively with Apple HomeKit, Google Assistant, Amazon Alexa, and SmartThings',
      '1500 lumens adjustable brightness ranging from gentle cozy warm candle glow to crisp daylight',
      'Weighted anti-tip solid aluminum alloy base with 3-minute tool-free snap assembly'
    ]),
    specs_json: JSON.stringify({
      'Height': '57 inches (145 cm)',
      'Brightness': '1500 Lumens Max',
      'Color Temperature': '2200K - 6500K Tunable White + RGBIC',
      'Connectivity': 'Wi-Fi 2.4GHz, Bluetooth 5.0, Matter',
      'Lifespan': '50,000 Hours'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'finish',
      colors: [
        { name: 'Matte Space Black', code: '#09090b', inStock: true },
        { name: 'Nordic White Anodized', code: '#f1f5f9', inStock: true }
      ]
    })
  },

  // 5. Gaming & Esports
  {
    title: 'Vortex RGB Mechanical Gaming Keyboard - Hot-Swappable Optical Switches',
    slug: 'vortex-rgb-mechanical-gaming-keyboard',
    brand: 'Vortex Gaming',
    category_slug: 'gaming',
    price: 139.99,
    original_price: 179.99,
    discount_percent: 22,
    rating: 4.8,
    review_count: 512,
    stock: 25,
    badge: 'Best Seller',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Save 22% On Prime Gaming Deals',
    description: 'Engineered for tournament esports dominance. Features hot-swappable analog optical switches with 0.1mm to 4.0mm adjustable rapid trigger actuation, per-key RGB backlighting, gasket mount structure, and PBT double-shot keycaps.',
    features_json: JSON.stringify([
      'Magnetic Hall-Effect Rapid Trigger switches with 0.1mm reset sensitivity for lightning-fast strafing',
      'Customizable per-key actuation points ranging from 0.1mm ultra-sensitive to 4.0mm deep press',
      'Poron acoustic foam and silicone gasket-mounted design for a deep, satisfying thock sound profile',
      'Seamless tri-mode connectivity: 2.4GHz Ultra-Low Latency 1ms wireless, Bluetooth 5.2, and USB-C',
      'Solid CNC anodized aluminum top plate with magnetic memory-foam plush wrist rest included'
    ]),
    specs_json: JSON.stringify({
      'Layout': '75% Compact TKL Layout (82 Keys)',
      'Polling Rate': '8000Hz Ultra-Polling (0.125ms latency)',
      'Keycaps': 'Double-Shot PBT Cherry Profile',
      'Battery': '4000mAh (Up to 200 hours RGB Off)',
      'Compatibility': 'Windows, macOS, Linux, PS5, Xbox Series X'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'switches',
      sizes: [
        { label: 'Speed Linear Magnetic Switches (Default)', priceDelta: 0 },
        { label: 'Silent Tactile Gasket Switches', priceDelta: 15 },
        { label: 'Clicky Optical Blue Switches', priceDelta: 0 }
      ]
    })
  },
  {
    title: 'AeroGlide Ultra-Light 49g Wireless Esports Gaming Mouse',
    slug: 'aeroglide-ultralight-wireless-gaming-mouse',
    brand: 'Vortex Gaming',
    category_slug: 'gaming',
    price: 99.99,
    original_price: 139.99,
    discount_percent: 28,
    rating: 4.9,
    review_count: 367,
    stock: 30,
    badge: 'Amazon Choice',
    is_bestseller: 1,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Limited Esports Discount - 28% Off',
    description: 'Breakthrough 49-gram magnesium-alloy skeleton wireless gaming mouse with 32,000 DPI PAW3395 optical sensor, 8000Hz polling rate, optical micro-switches, and 100% pure PTFE virgin glide skates.',
    features_json: JSON.stringify([
      'Ultra-lightweight 49g magnesium-alloy exoskeleton structure without honeycomb holes on palm surface',
      'Flagship PAW3395 optical sensor with 32,000 DPI, 750 IPS tracking speed, and 50G acceleration',
      '8000Hz hyper-polling wireless receiver reduces click-to-screen delay down to an imperceptible 0.125ms',
      'Optical switch actuators rated for 90 million clicks with zero debounce delay and zero double-click issues',
      'Up to 80 hours continuous competitive gaming battery life on a single fast USB-C charge'
    ]),
    specs_json: JSON.stringify({
      'Weight': '49 grams',
      'Sensor': 'PixArt PAW3395 Optical',
      'DPI Range': '50 - 32,000 DPI',
      'Polling Rate': 'Up to 8000Hz',
      'Skates': '100% Virgin Grade PTFE'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Cyber Ghost White', code: '#f8fafc', inStock: true },
        { name: 'Vortex Midnight Black', code: '#09090b', inStock: true },
        { name: 'Cyber Neon Yellow', code: '#eab308', inStock: true }
      ]
    })
  },
  {
    title: 'MetaVerse Pro 4K VR Virtual Reality Headset & Controllers',
    slug: 'metaverse-pro-4k-vr-headset',
    brand: 'OmniReality',
    category_slug: 'gaming',
    price: 529.99,
    original_price: 649.99,
    discount_percent: 18,
    rating: 4.7,
    review_count: 183,
    stock: 10,
    badge: 'Popular',
    is_bestseller: 0,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Save $120 on Next-Gen VR',
    description: 'Immerse yourself in next-generation standalone and PC-VR gaming. Dual 4K+ pancake optical lenses with 115° field of view, full-color passthrough mixed reality, and ergonomic self-tracking motion controllers.',
    features_json: JSON.stringify([
      'Dual 4K+ (2064x2208 per eye) resolution with pancake optics for edge-to-edge razor clarity',
      'High-definition full-color stereo passthrough cameras blend virtual worlds with your physical room',
      'Qualcomm Snapdragon XR2 Gen 2 platform delivering 2.5x the graphic processing power',
      'Ringless ergonomic motion controllers featuring TruTouch haptic feedback and self-tracking sensors',
      'Stream PC-VR games wirelessly at ultra-high bitrates via Wi-Fi 6E or high-speed USB-C link cable'
    ]),
    specs_json: JSON.stringify({
      'Resolution': '4128 x 2208 combined 4K+',
      'Refresh Rate': '90Hz / 120Hz Support',
      'Field of View': '115° Diagonal',
      'Storage': '256GB High-Speed Flash',
      'Audio': 'Integrated 3D Spatial Audio Speakers'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'storage',
      sizes: [
        { label: '256GB VR Headset (Default)', priceDelta: 0 },
        { label: '512GB VR Headset + Elite Battery Strap', priceDelta: 150 }
      ]
    })
  },

  // 6. Beauty & Wellness
  {
    title: 'AuraSonic Pro Microcurrent Facial Sculpting & Cleansing Device',
    slug: 'aurasonic-pro-microcurrent-facial-device',
    brand: 'AuraGlow Beauty',
    category_slug: 'beauty-wellness',
    price: 159.99,
    original_price: 219.99,
    discount_percent: 27,
    rating: 4.8,
    review_count: 320,
    stock: 20,
    badge: 'Amazon Choice',
    is_bestseller: 1,
    is_featured: 1,
    is_deal: 1,
    deal_text: 'Prime Beauty Deal - 27% Off',
    description: 'Spa-grade anti-aging skin therapy at home. Combines 8000 T-Sonic pulsations per minute, red & blue LED light phototherapy, soothing thermal warming, and clinically proven microcurrent facial muscle contouring.',
    features_json: JSON.stringify([
      'Microcurrent Contouring Technology gently stimulates facial muscles for lifted, toned, and defined cheekbones',
      'Red Light (630nm) stimulates collagen synthesis; Blue Light (415nm) targets blemishes and acne-causing bacteria',
      'T-Sonic Transdermal Pulsations remove 99.5% of dirt, oil, makeup residue, and dead skin cells',
      'Thermotherapy warming plates open pores to maximize deep penetration of serums and moisturizers',
      'Ultra-hygienic soft medical-grade silicone brush bristles that are 35x more hygienic than nylon'
    ]),
    specs_json: JSON.stringify({
      'Battery': 'Rechargeable Li-Ion (100 uses per charge)',
      'Waterproof': '100% IPX8 Waterproof for shower use',
      'LED Modes': 'Red 630nm, Blue 415nm, Green 525nm',
      'Microcurrent Levels': '5 Intensity Settings'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Blush Rose Pink', code: '#f472b6', inStock: true },
        { name: 'Lavender Mist', code: '#a855f7', inStock: true },
        { name: 'Pearl Mint Green', code: '#34d399', inStock: true }
      ]
    })
  },
  {
    title: 'IonicGlide High-Speed Supersonic Hair Dryer with Negative Ion Tech',
    slug: 'ionicglide-supersonic-hair-dryer',
    brand: 'LuxeSalon Pro',
    category_slug: 'beauty-wellness',
    price: 129.99,
    original_price: 179.99,
    discount_percent: 28,
    rating: 4.9,
    review_count: 489,
    stock: 25,
    badge: 'Best Seller',
    is_bestseller: 1,
    is_featured: 0,
    is_deal: 1,
    deal_text: 'Save $50 (28% off)',
    description: 'Ultra-fast dry time without extreme heat damage. 110,000 RPM brushless motor, 200 million negative ions for mirror-like shine and zero frizz, smart microprocessor thermal sensor checking heat 100 times per second.',
    features_json: JSON.stringify([
      '110,000 RPM high-speed brushless motor produces high-velocity 23m/s controlled airflow for 3x faster drying',
      '200 Million Negative Ions per cm³ neutralize static electricity, flatten hair cuticles, and lock in natural moisture',
      'Intelligent NTC Thermal Sensor monitors airflow temperature 100x/sec to prevent hair overheating damage',
      'Ultra-quiet acoustic noise reduction operates at under 59dB during maximum airflow operation',
      'Includes 3 magnetic 360° rotating styling attachments: Styling Concentrator, Diffuser, and Smoothing Nozzle'
    ]),
    specs_json: JSON.stringify({
      'Motor Speed': '110,000 RPM Brushless',
      'Power': '1600W High Efficiency',
      'Heat Settings': '4 Temperatures + Cold Shot',
      'Speed Settings': '3 Airflow Speeds',
      'Weight': '407 grams ultra-balanced'
    }),
    images_json: JSON.stringify([
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=80'
    ]),
    variants_json: JSON.stringify({
      type: 'colors',
      colors: [
        { name: 'Space Grey & Fuchsia Pink', code: '#ec4899', inStock: true },
        { name: 'Matte Moonlight White & Gold', code: '#facc15', inStock: true },
        { name: 'Emerald Forest Green', code: '#059669', inStock: true }
      ]
    })
  }
];

const sampleReviews = [
  {
    product_slug: 'aurasound-spatial-anc-headphones',
    user_name: 'David Reynolds',
    rating: 5,
    title: 'The best headphones I have ever owned - hands down!',
    comment: 'The noise cancellation rivals the best in the industry. Spatial audio is mind blowing when watching 4K movies or playing games on my laptop. The memory foam is super soft and I wear these for 8 hours a day with zero ear fatigue.',
    verified_purchase: 1,
    helpful_count: 48
  },
  {
    product_slug: 'aurasound-spatial-anc-headphones',
    user_name: 'Sarah Chen',
    rating: 5,
    title: 'Unbelievable sound quality and 50h battery life is REAL',
    comment: 'Took these on a 14-hour international flight. The engine noise was completely eliminated. The quick charge gave me hours of battery in minutes. Highly recommend!',
    verified_purchase: 1,
    helpful_count: 29
  },
  {
    product_slug: 'aurabook-pro-16-m3-max',
    user_name: 'Alex Turner',
    rating: 5,
    title: 'A beast for 4K video editing and 3D rendering',
    comment: 'I export 10-bit 4K multi-cam timelines in DaVinci Resolve in seconds. The display is gorgeous, color accurate right out of the box, and the battery literally lasts an entire day of heavy work.',
    verified_purchase: 1,
    helpful_count: 85
  },
  {
    product_slug: 'vanguard-chrono-automatic-watch',
    user_name: 'Marcus Sterling',
    rating: 5,
    title: 'Exquisite craftsmanship that punches way above its price tag',
    comment: 'The emerald sunburst dial catches the light in the most stunning way. Movement is smooth with +3 seconds per day accuracy. The exhibition caseback is a work of art.',
    verified_purchase: 1,
    helpful_count: 34
  },
  {
    product_slug: 'roboclean-master-x9-robot-vacuum',
    user_name: 'Elena Rostova',
    rating: 5,
    title: 'Truly life changing if you have pets or hardwood floors',
    comment: 'Our golden retriever sheds nonstop. This robot runs every morning, avoids dog toys with the 3D camera, washes and dries its own mops, and our floors have never looked cleaner.',
    verified_purchase: 1,
    helpful_count: 62
  },
  {
    product_slug: 'vortex-rgb-mechanical-gaming-keyboard',
    user_name: 'Tyler Vance',
    rating: 5,
    title: 'Rapid trigger gives an undeniable competitive edge in FPS',
    comment: 'The magnetic switches feel so smooth. The 0.1mm actuation makes counter-strafing in CS2 and Valorant instant. Best gaming keyboard on the market.',
    verified_purchase: 1,
    helpful_count: 41
  }
];

const sampleCoupons = [
  {
    code: 'WELCOME10',
    discount_percent: 10,
    max_discount: 50.0,
    min_spend: 50.0,
    description: '10% off on your first order over $50'
  },
  {
    code: 'NEXUS20',
    discount_percent: 20,
    max_discount: 150.0,
    min_spend: 100.0,
    description: '20% off for prime members on orders over $100'
  },
  {
    code: 'SUPERDEAL',
    discount_percent: 25,
    max_discount: 200.0,
    min_spend: 200.0,
    description: '25% mega savings on purchases over $200'
  }
];

async function seedDatabase() {
  try {
    console.log('Seeding categories...');
    for (const cat of sampleCategories) {
      await query.run(
        `INSERT OR IGNORE INTO categories (name, slug, icon, image, description)
         VALUES (?, ?, ?, ?, ?)`,
        [cat.name, cat.slug, cat.icon, cat.image, cat.description]
      );
    }

    const categories = await query.all('SELECT * FROM categories');
    const catMap = {};
    categories.forEach(c => { catMap[c.slug] = c; });

    console.log('Seeding products...');
    for (const p of sampleProducts) {
      const cat = catMap[p.category_slug];
      const catId = cat ? cat.id : 1;
      const catName = cat ? cat.name : 'General';

      await query.run(
        `INSERT OR REPLACE INTO products (
          title, slug, brand, category_id, category_name, price, original_price,
          discount_percent, rating, review_count, stock, in_stock, badge,
          description, features_json, specs_json, images_json, variants_json,
          is_bestseller, is_featured, is_deal, deal_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.title, p.slug, p.brand, catId, catName, p.price, p.original_price,
          p.discount_percent, p.rating, p.review_count, p.stock, 1, p.badge,
          p.description, p.features_json, p.specs_json, p.images_json, p.variants_json,
          p.is_bestseller, p.is_featured, p.is_deal, p.deal_text
        ]
      );
    }

    // Update category counts
    for (const cat of categories) {
      const countRes = await query.get(
        'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
        [cat.id]
      );
      await query.run(
        'UPDATE categories SET item_count = ? WHERE id = ?',
        [countRes ? countRes.count : 0, cat.id]
      );
    }

    // Seed Sample Reviews
    console.log('Seeding reviews...');
    for (const rev of sampleReviews) {
      const prod = await query.get('SELECT id FROM products WHERE slug = ?', [rev.product_slug]);
      if (prod) {
        await query.run(
          `INSERT OR IGNORE INTO reviews (
            product_id, user_name, user_avatar, rating, title, comment, verified_purchase, helpful_count
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            prod.id, rev.user_name,
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(rev.user_name)}`,
            rev.rating, rev.title, rev.comment, rev.verified_purchase, rev.helpful_count
          ]
        );
      }
    }

    // Seed Coupons
    console.log('Seeding coupons...');
    for (const c of sampleCoupons) {
      await query.run(
        `INSERT OR IGNORE INTO coupons (code, discount_percent, max_discount, min_spend, description)
         VALUES (?, ?, ?, ?, ?)`,
        [c.code, c.discount_percent, c.max_discount, c.min_spend, c.description]
      );
    }

    // Seed Demo Users (Customer & Admin)
    console.log('Seeding demo accounts...');
    const hashedPw = await bcrypt.hash('password123', 10);
    
    await query.run(
      `INSERT OR IGNORE INTO users (name, email, password_hash, phone, role, avatar)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Alex Morgan',
        'customer@nexus.com',
        hashedPw,
        '+1 (555) 234-5678',
        'customer',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      ]
    );

    const demoUser = await query.get('SELECT id FROM users WHERE email = ?', ['customer@nexus.com']);
    if (demoUser) {
      await query.run(
        `INSERT OR IGNORE INTO addresses (user_id, full_name, street, city, state, postal_code, country, phone, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          demoUser.id,
          'Alex Morgan',
          '742 Evergreen Terrace, Suite 402',
          'Seattle',
          'WA',
          '98101',
          'United States',
          '+1 (555) 234-5678',
          1
        ]
      );
    }

    console.log('Database seeded successfully with rich demo data!');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

module.exports = { seedDatabase };
