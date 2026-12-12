/**
 * BOP Seed Data (Calcutta Jewellers — Imitation & Plated Jewellery Demo)
 * Generates a fresh, internally consistent demonstration dataset.
 * Excludes all precious-metal assumptions (no gold/silver rates, purity, HUID, or weight pricing).
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  function createSeedData() {
    const locations = [
      { id: 'LOC-WH-01', code: 'CW-KOL', name: 'Central Warehouse', type: 'Warehouse', parentId: 'ORG-CJ-01', address: '14 Brabourne Road, Burrabazar, Kolkata 700001', manager: 'Debashis Roy', status: 'Active', isDefaultReceiving: true },
      { id: 'LOC-ST-01', code: 'PS-01', name: 'Park Street Store', type: 'Store', parentId: 'ORG-CJ-01', address: '42 Park Street, Kolkata 700016', manager: 'Ananya Sen', status: 'Active', isDefaultReceiving: false },
      { id: 'LOC-ST-02', code: 'SL-02', name: 'Salt Lake Store', type: 'Store', parentId: 'ORG-CJ-01', address: 'City Centre 1, Sector I, Salt Lake, Kolkata 700064', manager: 'Sourav Chatterjee', status: 'Active', isDefaultReceiving: false },
      { id: 'LOC-ST-03', code: 'GH-03', name: 'Gariahat Store', type: 'Store', parentId: 'ORG-CJ-01', address: '18 Rashbehari Avenue, Gariahat, Kolkata 700029', manager: 'Rituparna Das', status: 'Active', isDefaultReceiving: false },
      { id: 'LOC-ST-04', code: 'NT-04', name: 'New Town Store', type: 'Store', parentId: 'ORG-CJ-01', address: 'Axis Mall, Action Area I, New Town, Kolkata 700156', manager: 'Arjun Mukherjee', status: 'Active', isDefaultReceiving: false }
    ];

    const users = [
      { id: 'USR-001', name: 'Vikramaditya Bose', roleCode: 'BR-01', roleName: 'Organisation Owner', defaultLocationId: 'LOC-WH-01', status: 'Active' },
      { id: 'USR-002', name: 'Debashis Roy', roleCode: 'BR-03', roleName: 'Operations Manager', defaultLocationId: 'LOC-WH-01', status: 'Active' },
      { id: 'USR-003', name: 'Ananya Sen', roleCode: 'BR-04', roleName: 'Store Manager (Park Street)', defaultLocationId: 'LOC-ST-01', status: 'Active' },
      { id: 'USR-004', name: 'Subhajit Ghosh', roleCode: 'BR-05', roleName: 'Inventory Executive', defaultLocationId: 'LOC-WH-01', status: 'Active' },
      { id: 'USR-005', name: 'Meera Banerjee', roleCode: 'BR-06', roleName: 'Procurement Executive', defaultLocationId: 'LOC-WH-01', status: 'Active' },
      { id: 'USR-006', name: 'Riya Dutta', roleCode: 'BR-07', roleName: 'Sales Executive (Park Street)', defaultLocationId: 'LOC-ST-01', status: 'Active' },
      { id: 'USR-007', name: 'Kaushik Mitra', roleCode: 'BR-08', roleName: 'Finance Executive', defaultLocationId: 'HEAD_OFFICE', status: 'Active' }
    ];

    const categories = [
      { id: 'CAT-01', name: 'Necklaces', status: 'Active', sortOrder: 1 },
      { id: 'CAT-02', name: 'Earrings', status: 'Active', sortOrder: 2 },
      { id: 'CAT-03', name: 'Bangles', status: 'Active', sortOrder: 3 },
      { id: 'CAT-04', name: 'Bracelets', status: 'Active', sortOrder: 4 },
      { id: 'CAT-05', name: 'Rings', status: 'Active', sortOrder: 5 },
      { id: 'CAT-06', name: 'Pendants', status: 'Active', sortOrder: 6 },
      { id: 'CAT-07', name: 'Jewellery Sets', status: 'Active', sortOrder: 7 },
      { id: 'CAT-08', name: 'Anklets', status: 'Active', sortOrder: 8 },
      { id: 'CAT-09', name: 'Accessories', status: 'Active', sortOrder: 9 }
    ];

    const products = [
      { id: 'PRD-001', sku: 'NK-1001', barcode: 'CJ8901001', name: 'Floral Kundan Choker Necklace', categoryId: 'CAT-01', category: 'Necklaces', subcategory: 'Choker', description: 'Handcrafted kundan choker with pearl drops', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Antique Gold', finish: 'Antique', stone: 'Kundan & Faux Pearl', collection: 'Festive Heritage', variant: 'Adjustable', purchaseCost: 620, landedCost: 650, sellingPrice: 1490, image: 'gold_necklace.png', status: 'Active', individualTracking: false, reorderLevel: 8 },
      { id: 'PRD-002', sku: 'NK-1002', barcode: 'CJ8901002', name: 'Temple Matte Rani Haar', categoryId: 'CAT-01', category: 'Necklaces', subcategory: 'Long Necklace', description: 'Traditional temple motif long plated necklace', baseMaterial: 'Copper Alloy', plating: 'Matte Gold-Plated', platingColour: 'Temple Gold', finish: 'Matte', stone: 'Kemp Stone', collection: 'Pujo Classic', variant: '24 inch', purchaseCost: 840, landedCost: 880, sellingPrice: 1990, image: 'gold_necklace.png', status: 'Active', individualTracking: false, reorderLevel: 6 },
      { id: 'PRD-003', sku: 'NK-1003', barcode: 'CJ8901003', name: 'AD Emerald Layered Chain', categoryId: 'CAT-01', category: 'Necklaces', subcategory: 'Layered', description: 'American diamond double-layer party necklace', baseMaterial: 'Brass', plating: 'Rhodium-Plated', platingColour: 'Silver Tone', finish: 'Glossy', stone: 'CZ / AD & Green Glass', collection: 'Evening Glam', variant: '18 inch', purchaseCost: 520, landedCost: 550, sellingPrice: 1290, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 8 },
      { id: 'PRD-004', sku: 'NK-1004', barcode: 'CJ8901004', name: 'Oxidised Afghani Coin Hasli', categoryId: 'CAT-01', category: 'Necklaces', subcategory: 'Hasli', description: 'Boho oxidised silver-plated coin collar', baseMaterial: 'German Silver Alloy', plating: 'Oxidised Silver-Plated', platingColour: 'Antique Silver', finish: 'Oxidised', stone: 'None', collection: 'Boho Street', variant: 'Standard', purchaseCost: 290, landedCost: 310, sellingPrice: 750, image: 'gold_necklace.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-005', sku: 'NK-1005', barcode: 'CJ8901005', name: 'Rose Gold Minimalist Snake Chain', categoryId: 'CAT-01', category: 'Necklaces', subcategory: 'Chain', description: 'Anti-tarnish everyday snake chain', baseMaterial: 'Stainless Steel', plating: 'Rose Gold-Plated', platingColour: 'Rose Gold', finish: 'Mirror Gloss', stone: 'None', collection: 'Daily Minimal', variant: '16 inch', purchaseCost: 210, landedCost: 225, sellingPrice: 590, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 12 },

      { id: 'PRD-006', sku: 'ER-1006', barcode: 'CJ8901006', name: 'Meenakari Dome Jhumka', categoryId: 'CAT-02', category: 'Earrings', subcategory: 'Jhumka', description: 'Hand-painted meenakari jhumka with ghungroo drops', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Yellow Gold', finish: 'Glossy', stone: 'Enamel & Beads', collection: 'Festive Heritage', variant: 'Crimson Red', purchaseCost: 240, landedCost: 255, sellingPrice: 650, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 12 },
      { id: 'PRD-007', sku: 'ER-1007', barcode: 'CJ8901007', name: 'Oxidised Peacock Chandbali', categoryId: 'CAT-02', category: 'Earrings', subcategory: 'Chandbali', description: 'Statement peacock motif oxidised chandbali', baseMaterial: 'Alloy', plating: 'Oxidised Silver-Plated', platingColour: 'Antique Silver', finish: 'Oxidised', stone: 'Mirror & Beads', collection: 'Boho Street', variant: 'Large', purchaseCost: 190, landedCost: 205, sellingPrice: 520, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 12 },
      { id: 'PRD-008', sku: 'ER-1008', barcode: 'CJ8901008', name: 'AD Solitaire Halo Studs', categoryId: 'CAT-02', category: 'Earrings', subcategory: 'Studs', description: 'Sparkling cubic zirconia halo stud earrings', baseMaterial: 'Brass', plating: 'Rhodium-Plated', platingColour: 'White Silver', finish: 'Glossy', stone: 'CZ / AD', collection: 'Evening Glam', variant: '8 mm', purchaseCost: 180, landedCost: 195, sellingPrice: 490, image: 'diamond_ring.png', status: 'Active', individualTracking: false, reorderLevel: 15 },
      { id: 'PRD-009', sku: 'ER-1009', barcode: 'CJ8901009', name: 'Pearl Drop Kundan Jhumki', categoryId: 'CAT-02', category: 'Earrings', subcategory: 'Jhumka', description: 'Lightweight kundan jhumki with freshwater-look pearls', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Champagne Gold', finish: 'Matte', stone: 'Kundan & Pearl', collection: 'Bridal Light', variant: 'Medium', purchaseCost: 310, landedCost: 330, sellingPrice: 790, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-010', sku: 'ER-1010', barcode: 'CJ8901010', name: 'Anti-Tarnish Twisted Hoops', categoryId: 'CAT-02', category: 'Earrings', subcategory: 'Hoops', description: 'Water-resistant daily wear twisted hoop earrings', baseMaterial: 'Stainless Steel', plating: '18K Tone Gold-Plated', platingColour: 'Warm Gold', finish: 'Glossy', stone: 'None', collection: 'Daily Minimal', variant: '25 mm', purchaseCost: 150, landedCost: 160, sellingPrice: 420, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 15 },

      { id: 'PRD-011', sku: 'BG-1011', barcode: 'CJ8901011', name: 'Kundan & Pearl Kada Pair', categoryId: 'CAT-03', category: 'Bangles', subcategory: 'Kada', description: 'Screw-clasp kundan kada set of 2', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Antique Gold', finish: 'Antique', stone: 'Kundan & Pearl', collection: 'Festive Heritage', variant: '2.6', purchaseCost: 540, landedCost: 570, sellingPrice: 1350, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 8 },
      { id: 'PRD-012', sku: 'BG-1012', barcode: 'CJ8901012', name: 'AD Eternity Slim Bangles (Set of 4)', categoryId: 'CAT-03', category: 'Bangles', subcategory: 'Churi', description: 'Stackable American diamond bangle set of 4', baseMaterial: 'Copper Alloy', plating: 'Rose Gold-Plated', platingColour: 'Rose Gold', finish: 'Glossy', stone: 'CZ / AD', collection: 'Evening Glam', variant: '2.4', purchaseCost: 460, landedCost: 485, sellingPrice: 1190, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 8 },
      { id: 'PRD-013', sku: 'BG-1013', barcode: 'CJ8901013', name: 'Bengali Sankha-Pola Plated Bangle', categoryId: 'CAT-03', category: 'Bangles', subcategory: 'Traditional', description: 'Gold-plated filigree overlay on red/white acrylic', baseMaterial: 'Acrylic & Brass', plating: 'Gold-Plated', platingColour: 'Yellow Gold', finish: 'Glossy', stone: 'None', collection: 'Pujo Classic', variant: '2.6', purchaseCost: 260, landedCost: 275, sellingPrice: 690, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-014', sku: 'BG-1014', barcode: 'CJ8901014', name: 'Oxidised Carved Tribal Kada', categoryId: 'CAT-03', category: 'Bangles', subcategory: 'Kada', description: 'Broad openable oxidised bangle', baseMaterial: 'Alloy', plating: 'Oxidised Silver-Plated', platingColour: 'Antique Silver', finish: 'Oxidised', stone: 'None', collection: 'Boho Street', variant: 'Free Size', purchaseCost: 210, landedCost: 225, sellingPrice: 550, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 10 },

      { id: 'PRD-015', sku: 'BR-1015', barcode: 'CJ8901015', name: 'AD Tennis Bracelet', categoryId: 'CAT-04', category: 'Bracelets', subcategory: 'Tennis', description: 'Single-line cubic zirconia tennis bracelet with box clasp', baseMaterial: 'Brass', plating: 'Rhodium-Plated', platingColour: 'Silver Tone', finish: 'Glossy', stone: 'CZ / AD', collection: 'Evening Glam', variant: '7 inch', purchaseCost: 350, landedCost: 370, sellingPrice: 890, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-016', sku: 'BR-1016', barcode: 'CJ8901016', name: 'Evil Eye Charm Link Bracelet', categoryId: 'CAT-04', category: 'Bracelets', subcategory: 'Charm', description: 'Delicate anti-tarnish evil eye bracelet', baseMaterial: 'Stainless Steel', plating: '18K Tone Gold-Plated', platingColour: 'Warm Gold', finish: 'Glossy', stone: 'Enamel & Crystal', collection: 'Daily Minimal', variant: 'Adjustable', purchaseCost: 165, landedCost: 175, sellingPrice: 450, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 14 },
      { id: 'PRD-017', sku: 'BR-1017', barcode: 'CJ8901017', name: 'Rose Gold Clover Cuff', categoryId: 'CAT-04', category: 'Bracelets', subcategory: 'Cuff', description: 'Mother-of-pearl look clover motif cuff bracelet', baseMaterial: 'Stainless Steel', plating: 'Rose Gold-Plated', platingColour: 'Rose Gold', finish: 'Mirror Gloss', stone: 'Shell Inlay', collection: 'Daily Minimal', variant: 'Standard', purchaseCost: 280, landedCost: 295, sellingPrice: 740, image: 'gold_bangle.png', status: 'Active', individualTracking: false, reorderLevel: 10 },

      { id: 'PRD-018', sku: 'RG-1018', barcode: 'CJ8901018', name: 'Royal Kundan Cocktail Ring', categoryId: 'CAT-05', category: 'Rings', subcategory: 'Cocktail', description: 'Adjustable oversized kundan statement ring', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Antique Gold', finish: 'Antique', stone: 'Kundan & Meenakari', collection: 'Festive Heritage', variant: 'Adjustable', purchaseCost: 175, landedCost: 185, sellingPrice: 480, image: 'diamond_ring.png', status: 'Active', individualTracking: false, reorderLevel: 12 },
      { id: 'PRD-019', sku: 'RG-1019', barcode: 'CJ8901019', name: 'AD Princess Solitaire Ring', categoryId: 'CAT-05', category: 'Rings', subcategory: 'Solitaire', description: 'Square-cut CZ solitaire ring with pave band', baseMaterial: 'Brass', plating: 'Rhodium-Plated', platingColour: 'White Silver', finish: 'Glossy', stone: 'CZ / AD', collection: 'Evening Glam', variant: 'Size 7', purchaseCost: 195, landedCost: 210, sellingPrice: 540, image: 'diamond_ring.png', status: 'Active', individualTracking: false, reorderLevel: 12 },
      { id: 'PRD-020', sku: 'RG-1020', barcode: 'CJ8901020', name: 'Oxidised Mirror Ghungroo Ring', categoryId: 'CAT-05', category: 'Rings', subcategory: 'Statement', description: 'Traditional mirror-work adjustable finger ring', baseMaterial: 'Alloy', plating: 'Oxidised Silver-Plated', platingColour: 'Antique Silver', finish: 'Oxidised', stone: 'Glass Mirror', collection: 'Boho Street', variant: 'Adjustable', purchaseCost: 95, landedCost: 105, sellingPrice: 290, image: 'diamond_ring.png', status: 'Active', individualTracking: false, reorderLevel: 15 },
      { id: 'PRD-021', sku: 'RG-1021', barcode: 'CJ8901021', name: 'Rose Gold Stackable Band Trio', categoryId: 'CAT-05', category: 'Rings', subcategory: 'Band', description: 'Set of 3 textured anti-tarnish bands', baseMaterial: 'Stainless Steel', plating: 'Rose Gold-Plated', platingColour: 'Rose Gold', finish: 'Satin', stone: 'Crystal', collection: 'Daily Minimal', variant: 'Size 6', purchaseCost: 160, landedCost: 170, sellingPrice: 440, image: 'diamond_ring.png', status: 'Active', individualTracking: false, reorderLevel: 12 },

      { id: 'PRD-022', sku: 'PD-1022', barcode: 'CJ8901022', name: 'AD Heart Pendant with Chain', categoryId: 'CAT-06', category: 'Pendants', subcategory: 'Pendant Set', description: 'Delicate CZ heart pendant on 18-inch chain', baseMaterial: 'Brass', plating: 'Rose Gold-Plated', platingColour: 'Rose Gold', finish: 'Glossy', stone: 'CZ / AD', collection: 'Daily Minimal', variant: '18 inch', purchaseCost: 230, landedCost: 245, sellingPrice: 590, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-023', sku: 'PD-1023', barcode: 'CJ8901023', name: 'Temple Lakshmi Coin Pendant', categoryId: 'CAT-06', category: 'Pendants', subcategory: 'Traditional', description: 'Matte gold-plated Lakshmi motif pendant', baseMaterial: 'Copper Alloy', plating: 'Matte Gold-Plated', platingColour: 'Temple Gold', finish: 'Matte', stone: 'Kemp Stone', collection: 'Pujo Classic', variant: 'Medium', purchaseCost: 260, landedCost: 275, sellingPrice: 680, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-024', sku: 'PD-1024', barcode: 'CJ8901024', name: 'Baroque Pearl Drop Pendant', categoryId: 'CAT-06', category: 'Pendants', subcategory: 'Pearl', description: 'Minimalist faux baroque pearl pendant', baseMaterial: 'Stainless Steel', plating: '18K Tone Gold-Plated', platingColour: 'Warm Gold', finish: 'Glossy', stone: 'Faux Pearl', collection: 'Daily Minimal', variant: '16 inch', purchaseCost: 185, landedCost: 200, sellingPrice: 495, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 10 },

      { id: 'PRD-025', sku: 'JS-1025', barcode: 'CJ8901025', name: 'Maharani Bridal Kundan Necklace Set', categoryId: 'CAT-07', category: 'Jewellery Sets', subcategory: 'Bridal Set', description: 'Grand bridal choker, jhumkas and maang tikka set', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Antique Gold', finish: 'Antique', stone: 'Kundan, Meenakari & Pearl', collection: 'Bridal Heritage', variant: 'Full Set', purchaseCost: 1850, landedCost: 1950, sellingPrice: 4490, image: 'gold_necklace.png', status: 'Active', individualTracking: true, reorderLevel: 4 },
      { id: 'PRD-026', sku: 'JS-1026', barcode: 'CJ8901026', name: 'AD Cocktail Choker & Earring Set', categoryId: 'CAT-07', category: 'Jewellery Sets', subcategory: 'Party Set', description: 'Full CZ flexible choker with matching drop earrings', baseMaterial: 'Copper Alloy', plating: 'Rhodium-Plated', platingColour: 'Silver Tone', finish: 'Glossy', stone: 'CZ / AD', collection: 'Evening Glam', variant: 'Full Set', purchaseCost: 1320, landedCost: 1390, sellingPrice: 3290, image: 'gold_necklace.png', status: 'Active', individualTracking: true, reorderLevel: 4 },
      { id: 'PRD-027', sku: 'JS-1027', barcode: 'CJ8901027', name: 'Meenakari Pastel Choker Set', categoryId: 'CAT-07', category: 'Jewellery Sets', subcategory: 'Festive Set', description: 'Mint pastel enamel choker with matching studs', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Light Gold', finish: 'Glossy', stone: 'Enamel & Kundan', collection: 'Festive Heritage', variant: 'Mint Green', purchaseCost: 780, landedCost: 820, sellingPrice: 1890, image: 'gold_necklace.png', status: 'Active', individualTracking: false, reorderLevel: 6 },

      { id: 'PRD-028', sku: 'AK-1028', barcode: 'CJ8901028', name: 'Oxidised Ghungroo Payal Pair', categoryId: 'CAT-08', category: 'Anklets', subcategory: 'Traditional', description: 'Classic silver-plated ghungroo anklet pair', baseMaterial: 'German Silver Alloy', plating: 'Oxidised Silver-Plated', platingColour: 'Antique Silver', finish: 'Oxidised', stone: 'None', collection: 'Boho Street', variant: '10.5 inch', purchaseCost: 170, landedCost: 185, sellingPrice: 460, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 10 },
      { id: 'PRD-029', sku: 'AK-1029', barcode: 'CJ8901029', name: 'Minimalist Pearl Chain Anklet', categoryId: 'CAT-08', category: 'Anklets', subcategory: 'Delicate', description: 'Single-strand anti-tarnish chain anklet with pearl beads', baseMaterial: 'Stainless Steel', plating: '18K Tone Gold-Plated', platingColour: 'Warm Gold', finish: 'Glossy', stone: 'Faux Pearl', collection: 'Daily Minimal', variant: '10 inch', purchaseCost: 130, landedCost: 140, sellingPrice: 360, image: 'gold_chain.png', status: 'Active', individualTracking: false, reorderLevel: 12 },

      { id: 'PRD-030', sku: 'AC-1030', barcode: 'CJ8901030', name: 'Kundan Maang Tikka (Discontinued)', categoryId: 'CAT-09', category: 'Accessories', subcategory: 'Hair & Forehead', description: 'Classic single-strand kundan maang tikka', baseMaterial: 'Brass', plating: 'Gold-Plated', platingColour: 'Antique Gold', finish: 'Antique', stone: 'Kundan', collection: 'Festive Heritage', variant: 'Standard', purchaseCost: 140, landedCost: 150, sellingPrice: 380, image: 'gold_chain.png', status: 'Inactive', individualTracking: false, reorderLevel: 5 }
    ];

    const suppliers = [
      { id: 'SUP-001', code: 'S-001', name: 'Burrabazar Imitation Crafts', classification: 'Local Wholesaler', contactPerson: 'Ramesh Agarwal', phone: '9830112233', email: 'orders@burrabazarcrafts.demo', city: 'Kolkata', state: 'West Bengal', pin: '700007', address: '22 Cotton Street, Burrabazar, Kolkata 700007', paymentTerms: 'Net 15 Days', paymentDueDays: 15, status: 'Active', notes: 'Primary local bangle and bridal choker supplier' },
      { id: 'SUP-002', code: 'S-002', name: 'Jaipur Kundan House', classification: 'Regional Manufacturer', contactPerson: 'Mahendra Johari', phone: '9829044556', email: 'sales@jaipurkundan.demo', city: 'Jaipur', state: 'Rajasthan', pin: '302003', address: 'Johari Bazaar, Lane 4, Jaipur 302003', paymentTerms: 'Net 30 Days', paymentDueDays: 30, status: 'Active', notes: 'Kundan and meenakari festive sets' },
      { id: 'SUP-003', code: 'S-003', name: 'Rajkot Brass & Plating Works', classification: 'Regional Manufacturer', contactPerson: 'Kiran Patel', phone: '9825077889', email: 'dispatch@rajkotplating.demo', city: 'Rajkot', state: 'Gujarat', pin: '360001', address: 'Soni Bazaar Industrial Estate, Rajkot 360001', paymentTerms: 'Net 30 Days', paymentDueDays: 30, status: 'Active', notes: 'Brass base and micron gold-plated lines' },
      { id: 'SUP-004', code: 'S-004', name: 'Zaveri Fashion Findings', classification: 'National Distributor', contactPerson: 'Nikhil Mehta', phone: '9820133445', email: 'billing@zaverifashion.demo', city: 'Mumbai', state: 'Maharashtra', pin: '400002', address: 'Bhuleshwar Road, Mumbai 400002', paymentTerms: 'Advance / COD', paymentDueDays: 0, status: 'Active', notes: 'AD / CZ and anti-tarnish stainless steel' },
      { id: 'SUP-005', code: 'S-005', name: 'Shantiniketan Oxidised Studio', classification: 'Artisan Studio', contactPerson: 'Tapas Paul', phone: '9434099887', email: 'studio@shantiniketanox.demo', city: 'Bolpur', state: 'West Bengal', pin: '731204', address: 'Prantik Craft Market, Bolpur 731204', paymentTerms: 'Net 15 Days', paymentDueDays: 15, status: 'Active', notes: 'Oxidised silver-plated boho jewellery' }
    ];

    const customers = [
      { id: 'CUS-001', code: 'C-001', name: 'Sreemoyee Chatterjee', phone: '9831200101', email: 'sreemoyee@demo.cj', city: 'Kolkata', address: 'Ballygunge Place, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-002', code: 'C-002', name: 'Priyanka Saha', phone: '9831200102', email: 'priyanka.s@demo.cj', city: 'Kolkata', address: 'Salt Lake Sector II, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-003', code: 'C-003', name: 'Indrani Basu', phone: '9831200103', email: 'indrani.b@demo.cj', city: 'Kolkata', address: 'Park Circus, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-004', code: 'C-004', name: 'Tanusree Ghosh', phone: '9831200104', email: '', city: 'Kolkata', address: 'Gariahat Road, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-005', code: 'C-005', name: 'Arpita Mukherjee', phone: '9831200105', email: 'arpita.m@demo.cj', city: 'Kolkata', address: 'New Town Action Area I', tier: 'Regular', status: 'Active' },
      { id: 'CUS-006', code: 'C-006', name: 'Sohini Roy', phone: '9831200106', email: '', city: 'Kolkata', address: 'Alipore, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-007', code: 'C-007', name: 'Debolina Sen', phone: '9831200107', email: '', city: 'Kolkata', address: 'Jadavpur, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-008', code: 'C-008', name: 'Madhumita Das', phone: '9831200108', email: '', city: 'Kolkata', address: 'Lake Town, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-009', code: 'C-009', name: 'Nandini Ganguly', phone: '9831200109', email: '', city: 'Kolkata', address: 'Behala, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-010', code: 'C-010', name: 'Roshni Kapoor', phone: '9831200110', email: 'roshni@demo.cj', city: 'Kolkata', address: 'Camac Street, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-011', code: 'C-011', name: 'Payel Chakraborty', phone: '9831200111', email: '', city: 'Kolkata', address: 'Dum Dum, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-012', code: 'C-012', name: 'Ankita Verma', phone: '9831200112', email: '', city: 'Kolkata', address: 'New Alipore, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-013', code: 'C-013', name: 'Sayantani Dutta', phone: '9831200113', email: '', city: 'Kolkata', address: 'Tollygunge, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-014', code: 'C-014', name: 'Mousumi Biswas', phone: '9831200114', email: '', city: 'Kolkata', address: 'Kankurgachi, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-015', code: 'C-015', name: 'Shreya Banerjee', phone: '9831200115', email: 'shreya.b@demo.cj', city: 'Kolkata', address: 'Bhowanipore, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-016', code: 'C-016', name: 'Pooja Agarwala', phone: '9831200116', email: '', city: 'Kolkata', address: 'Burrabazar, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-017', code: 'C-017', name: 'Ritika Singhania', phone: '9831200117', email: '', city: 'Kolkata', address: 'Loudon Street, Kolkata', tier: 'VIP', status: 'Active' },
      { id: 'CUS-018', code: 'C-018', name: 'Subhashree Pal', phone: '9831200118', email: '', city: 'Kolkata', address: 'Kasba, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-019', code: 'C-019', name: 'Koyel Majumdar', phone: '9831200119', email: '', city: 'Kolkata', address: 'Rajarhat, Kolkata', tier: 'Regular', status: 'Active' },
      { id: 'CUS-020', code: 'C-020', name: 'Aparna Nandi', phone: '9831200120', email: '', city: 'Kolkata', address: 'Shyambazar, Kolkata', tier: 'Regular', status: 'Active' }
    ];

    const purchaseOrders = [
      {
        id: 'PO-001',
        poNumber: 'PO-2026-0001',
        date: '2026-11-20',
        expectedDate: '2026-11-26',
        supplierId: 'SUP-002',
        supplierName: 'Jaipur Kundan House',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        status: 'Complete',
        createdByUserId: 'USR-005',
        createdBy: 'Meera Banerjee',
        submittedByUserId: 'USR-005',
        submittedBy: 'Meera Banerjee',
        approvedByUserId: 'USR-002',
        approvedBy: 'Debashis Roy',
        notes: 'Festive kundan restock',
        items: [
          { productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', orderedQty: 30, receivedQty: 30, unitCost: 620 },
          { productId: 'PRD-011', sku: 'BG-1011', name: 'Kundan & Pearl Kada Pair', orderedQty: 25, receivedQty: 25, unitCost: 540 },
          { productId: 'PRD-025', sku: 'JS-1025', name: 'Maharani Bridal Kundan Necklace Set', orderedQty: 10, receivedQty: 10, unitCost: 1850 }
        ],
        subtotal: 50600,
        taxRate: 3,
        taxAmount: 1518,
        totalAmount: 52118
      },
      {
        id: 'PO-002',
        poNumber: 'PO-2026-0002',
        date: '2026-11-28',
        expectedDate: '2026-12-05',
        supplierId: 'SUP-003',
        supplierName: 'Rajkot Brass & Plating Works',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        status: 'Partial',
        createdByUserId: 'USR-005',
        createdBy: 'Meera Banerjee',
        submittedByUserId: 'USR-005',
        submittedBy: 'Meera Banerjee',
        approvedByUserId: null,
        approvedBy: null,
        notes: 'First batch received; second batch pending',
        items: [
          { productId: 'PRD-006', sku: 'ER-1006', name: 'Meenakari Dome Jhumka', orderedQty: 50, receivedQty: 30, unitCost: 240 },
          { productId: 'PRD-013', sku: 'BG-1013', name: 'Bengali Sankha-Pola Plated Bangle', orderedQty: 40, receivedQty: 20, unitCost: 260 }
        ],
        subtotal: 22400,
        taxRate: 3,
        taxAmount: 672,
        totalAmount: 23072
      },
      {
        id: 'PO-003',
        poNumber: 'PO-2026-0003',
        date: '2026-12-02',
        expectedDate: '2026-12-09',
        supplierId: 'SUP-004',
        supplierName: 'Zaveri Fashion Findings',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        status: 'Open',
        createdByUserId: 'USR-005',
        createdBy: 'Meera Banerjee',
        submittedByUserId: 'USR-005',
        submittedBy: 'Meera Banerjee',
        approvedByUserId: 'USR-002',
        approvedBy: 'Debashis Roy',
        notes: 'AD / CZ party collection order',
        items: [
          { productId: 'PRD-003', sku: 'NK-1003', name: 'AD Emerald Layered Chain', orderedQty: 25, receivedQty: 0, unitCost: 520 },
          { productId: 'PRD-008', sku: 'ER-1008', name: 'AD Solitaire Halo Studs', orderedQty: 40, receivedQty: 0, unitCost: 180 },
          { productId: 'PRD-015', sku: 'BR-1015', name: 'AD Tennis Bracelet', orderedQty: 30, receivedQty: 0, unitCost: 350 }
        ],
        subtotal: 30700,
        taxRate: 3,
        taxAmount: 921,
        totalAmount: 31621
      }
    ];

    const grns = [
      {
        id: 'GRN-001',
        grnNumber: 'GRN-2026-0001',
        date: '2026-11-25',
        poId: 'PO-001',
        poNumber: 'PO-2026-0001',
        supplierId: 'SUP-002',
        supplierName: 'Jaipur Kundan House',
        invoiceNo: 'JKH-26/884',
        invoiceDate: '2026-11-24',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        employee: 'Debashis Roy',
        status: 'Completed',
        items: [
          { productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 30, unitCost: 620, landedUnitCost: 650, amount: 18600 },
          { productId: 'PRD-011', sku: 'BG-1011', name: 'Kundan & Pearl Kada Pair', qty: 25, unitCost: 540, landedUnitCost: 570, amount: 13500 },
          { productId: 'PRD-025', sku: 'JS-1025', name: 'Maharani Bridal Kundan Necklace Set', qty: 10, unitCost: 1850, landedUnitCost: 1950, amount: 18500 }
        ],
        subtotal: 50600,
        additionalCosts: 2650,
        taxRate: 3,
        taxAmount: 1518,
        totalAmount: 54768,
        completedAt: '2026-11-25T14:20:00.000Z'
      },
      {
        id: 'GRN-002',
        grnNumber: 'GRN-2026-0002',
        date: '2026-11-30',
        poId: 'PO-002',
        poNumber: 'PO-2026-0002',
        supplierId: 'SUP-003',
        supplierName: 'Rajkot Brass & Plating Works',
        invoiceNo: 'RBP-4410',
        invoiceDate: '2026-11-29',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        employee: 'Subhajit Ghosh',
        status: 'Completed',
        items: [
          { productId: 'PRD-006', sku: 'ER-1006', name: 'Meenakari Dome Jhumka', qty: 30, unitCost: 240, landedUnitCost: 255, amount: 7200 },
          { productId: 'PRD-013', sku: 'BG-1013', name: 'Bengali Sankha-Pola Plated Bangle', qty: 20, unitCost: 260, landedUnitCost: 275, amount: 5200 }
        ],
        subtotal: 12400,
        additionalCosts: 750,
        taxRate: 3,
        taxAmount: 372,
        totalAmount: 13522,
        completedAt: '2026-11-30T11:10:00.000Z'
      },
      {
        id: 'GRN-003',
        grnNumber: 'GRN-2026-0003',
        date: '2026-12-03',
        poId: null,
        poNumber: null,
        supplierId: 'SUP-005',
        supplierName: 'Shantiniketan Oxidised Studio',
        invoiceNo: 'SOS-119',
        invoiceDate: '2026-12-03',
        locationId: 'LOC-WH-01',
        locationName: 'Central Warehouse',
        employee: 'Subhajit Ghosh',
        status: 'Draft',
        items: [
          { productId: 'PRD-004', sku: 'NK-1004', name: 'Oxidised Afghani Coin Hasli', qty: 15, unitCost: 290, landedUnitCost: 305, amount: 4350 },
          { productId: 'PRD-007', sku: 'ER-1007', name: 'Oxidised Peacock Chandbali', qty: 20, unitCost: 190, landedUnitCost: 200, amount: 3800 }
        ],
        subtotal: 8150,
        additionalCosts: 425,
        taxRate: 3,
        taxAmount: 244.5,
        totalAmount: 8819.5,
        completedAt: null
      }
    ];

    // Helper to build a clean inventory record with matching FIFO lot
    function makeInv(sku, productId, locationId, available, unitCost, opts) {
      const o = opts || {};
      const reserved = o.reserved || 0;
      const inTransit = o.inTransit || 0;
      const damaged = o.damaged || 0;
      const hold = o.hold || 0;
      const lotQty = available + reserved;
      const costLots = lotQty > 0
        ? [{ lotId: 'LOT-' + sku + '-' + locationId, grnNumber: o.grnNumber || 'OPENING-2026', date: o.date || '2026-11-25', unitCost: unitCost, qtyRemaining: lotQty }]
        : [];
      const alertRules = [
      { id: 'PENDING_APPROVAL', label: 'Pending Approvals', severity: 'Urgent', enabled: true, description: 'Documents awaiting authority (PO Pending Approval, Discrepancy/Adjustment Approval, Pricing Proposals)' },
      { id: 'PENDING_PO', label: 'Pending Purchase Orders', severity: 'Attention', enabled: true, description: 'Confirmed POs in Open or Partial status awaiting receipt (CM-04)' },
      { id: 'PENDING_GRN', label: 'Pending GRNs', severity: 'Attention', enabled: true, description: 'Draft GRNs started and not yet Completed (CM-05)' },
      { id: 'LOW_STOCK', label: 'Low Stock Alerts', severity: 'Urgent', enabled: true, description: 'Available stock at or below demo threshold (CJ-09 Open)' },
      { id: 'TRANSFER_AWAITING_RECEIPT', label: 'Transfers Awaiting Receipt', severity: 'Attention', enabled: true, description: 'Dispatched stock transfers In Transit (CM-08)' },
      { id: 'STOCK_DISCREPANCY', label: 'Stock Discrepancies', severity: 'Urgent', enabled: true, description: 'Open stock count/variance discrepancies not yet awaiting approval (CM-08)' },
      { id: 'UNSETTLED_PAYMENT', label: 'Unsettled Payments', severity: 'Attention', enabled: true, description: 'Customer AR > 0, Supplier AP > 0, or Unpaid Posted Expenses (CM-12)' }
    ];

    return {
        id: 'INV-' + sku + '-' + locationId,
        sku: sku,
        productId: productId,
        locationId: locationId,
        available: available,
        reserved: reserved,
        inTransit: inTransit,
        damaged: damaged,
        hold: hold,
        costLots: costLots
      };
    }

    // Seed inventory across Central Warehouse + 4 Retail Stores
    const inventory = [
      // Central Warehouse (LOC-WH-01)
      makeInv('NK-1001', 'PRD-001', 'LOC-WH-01', 18, 650, { grnNumber: 'GRN-2026-0001', inTransit: 4 }),
      makeInv('NK-1002', 'PRD-002', 'LOC-WH-01', 14, 880),
      makeInv('NK-1003', 'PRD-003', 'LOC-WH-01', 12, 550),
      makeInv('NK-1004', 'PRD-004', 'LOC-WH-01', 20, 310),
      makeInv('NK-1005', 'PRD-005', 'LOC-WH-01', 25, 225),
      makeInv('ER-1006', 'PRD-006', 'LOC-WH-01', 22, 255, { grnNumber: 'GRN-2026-0002', inTransit: 5 }),
      makeInv('ER-1007', 'PRD-007', 'LOC-WH-01', 24, 205),
      makeInv('ER-1008', 'PRD-008', 'LOC-WH-01', 30, 195),
      makeInv('ER-1009', 'PRD-009', 'LOC-WH-01', 18, 330),
      makeInv('ER-1010', 'PRD-010', 'LOC-WH-01', 28, 160),
      makeInv('BG-1011', 'PRD-011', 'LOC-WH-01', 15, 570, { grnNumber: 'GRN-2026-0001' }),
      makeInv('BG-1012', 'PRD-012', 'LOC-WH-01', 16, 485),
      makeInv('BG-1013', 'PRD-013', 'LOC-WH-01', 14, 275, { grnNumber: 'GRN-2026-0002' }),
      makeInv('BG-1014', 'PRD-014', 'LOC-WH-01', 18, 225),
      makeInv('BR-1015', 'PRD-015', 'LOC-WH-01', 20, 370),
      makeInv('BR-1016', 'PRD-016', 'LOC-WH-01', 26, 175),
      makeInv('BR-1017', 'PRD-017', 'LOC-WH-01', 16, 295),
      makeInv('RG-1018', 'PRD-018', 'LOC-WH-01', 22, 185),
      makeInv('RG-1019', 'PRD-019', 'LOC-WH-01', 20, 210),
      makeInv('RG-1020', 'PRD-020', 'LOC-WH-01', 30, 105),
      makeInv('RG-1021', 'PRD-021', 'LOC-WH-01', 18, 170),
      makeInv('PD-1022', 'PRD-022', 'LOC-WH-01', 20, 245),
      makeInv('PD-1023', 'PRD-023', 'LOC-WH-01', 18, 275),
      makeInv('PD-1024', 'PRD-024', 'LOC-WH-01', 16, 200),
      makeInv('JS-1025', 'PRD-025', 'LOC-WH-01', 6, 1950, { grnNumber: 'GRN-2026-0001' }),
      makeInv('JS-1026', 'PRD-026', 'LOC-WH-01', 5, 1390),
      makeInv('JS-1027', 'PRD-027', 'LOC-WH-01', 10, 820),
      makeInv('AK-1028', 'PRD-028', 'LOC-WH-01', 20, 185),
      makeInv('AK-1029', 'PRD-029', 'LOC-WH-01', 22, 140),

      // Park Street Store (LOC-ST-01) — flagship
      makeInv('NK-1001', 'PRD-001', 'LOC-ST-01', 8, 650, { reserved: 1 }),
      makeInv('NK-1002', 'PRD-002', 'LOC-ST-01', 5, 880),
      makeInv('NK-1003', 'PRD-003', 'LOC-ST-01', 7, 550),
      makeInv('NK-1005', 'PRD-005', 'LOC-ST-01', 10, 225),
      makeInv('ER-1006', 'PRD-006', 'LOC-ST-01', 12, 255),
      makeInv('ER-1008', 'PRD-008', 'LOC-ST-01', 14, 195),
      makeInv('ER-1009', 'PRD-009', 'LOC-ST-01', 9, 330),
      makeInv('BG-1011', 'PRD-011', 'LOC-ST-01', 6, 570),
      makeInv('BG-1012', 'PRD-012', 'LOC-ST-01', 8, 485),
      makeInv('BR-1015', 'PRD-015', 'LOC-ST-01', 9, 370),
      makeInv('BR-1017', 'PRD-017', 'LOC-ST-01', 7, 295),
      makeInv('RG-1018', 'PRD-018', 'LOC-ST-01', 10, 185),
      makeInv('RG-1019', 'PRD-019', 'LOC-ST-01', 11, 210),
      makeInv('PD-1022', 'PRD-022', 'LOC-ST-01', 8, 245),
      makeInv('JS-1025', 'PRD-025', 'LOC-ST-01', 2, 1950),
      makeInv('JS-1026', 'PRD-026', 'LOC-ST-01', 3, 1390),
      makeInv('JS-1027', 'PRD-027', 'LOC-ST-01', 4, 820, { damaged: 1 }),

      // Salt Lake Store (LOC-ST-02)
      makeInv('NK-1001', 'PRD-001', 'LOC-ST-02', 5, 650),
      makeInv('NK-1003', 'PRD-003', 'LOC-ST-02', 6, 550),
      makeInv('NK-1004', 'PRD-004', 'LOC-ST-02', 8, 310),
      makeInv('ER-1006', 'PRD-006', 'LOC-ST-02', 9, 255),
      makeInv('ER-1007', 'PRD-007', 'LOC-ST-02', 10, 205),
      makeInv('ER-1010', 'PRD-010', 'LOC-ST-02', 12, 160),
      makeInv('BG-1011', 'PRD-011', 'LOC-ST-02', 4, 570),
      makeInv('BG-1013', 'PRD-013', 'LOC-ST-02', 6, 275),
      makeInv('BR-1016', 'PRD-016', 'LOC-ST-02', 11, 175),
      makeInv('RG-1020', 'PRD-020', 'LOC-ST-02', 12, 105),
      makeInv('PD-1023', 'PRD-023', 'LOC-ST-02', 7, 275),
      makeInv('JS-1027', 'PRD-027', 'LOC-ST-02', 3, 820),
      makeInv('AK-1028', 'PRD-028', 'LOC-ST-02', 8, 185),

      // Gariahat Store (LOC-ST-03)
      makeInv('NK-1001', 'PRD-001', 'LOC-ST-03', 6, 650),
      makeInv('NK-1002', 'PRD-002', 'LOC-ST-03', 6, 880),
      makeInv('ER-1006', 'PRD-006', 'LOC-ST-03', 10, 255),
      makeInv('ER-1009', 'PRD-009', 'LOC-ST-03', 8, 330),
      makeInv('BG-1011', 'PRD-011', 'LOC-ST-03', 5, 570),
      makeInv('BG-1013', 'PRD-013', 'LOC-ST-03', 9, 275),
      makeInv('BR-1015', 'PRD-015', 'LOC-ST-03', 6, 370),
      makeInv('RG-1018', 'PRD-018', 'LOC-ST-03', 8, 185),
      makeInv('PD-1023', 'PRD-023', 'LOC-ST-03', 6, 275),
      makeInv('JS-1025', 'PRD-025', 'LOC-ST-03', 2, 1950),
      makeInv('AK-1028', 'PRD-028', 'LOC-ST-03', 7, 185),

      // New Town Store (LOC-ST-04)
      makeInv('NK-1003', 'PRD-003', 'LOC-ST-04', 5, 550),
      makeInv('NK-1005', 'PRD-005', 'LOC-ST-04', 9, 225),
      makeInv('ER-1008', 'PRD-008', 'LOC-ST-04', 10, 195),
      makeInv('ER-1010', 'PRD-010', 'LOC-ST-04', 11, 160),
      makeInv('BG-1012', 'PRD-012', 'LOC-ST-04', 5, 485),
      makeInv('BR-1016', 'PRD-016', 'LOC-ST-04', 9, 175),
      makeInv('BR-1017', 'PRD-017', 'LOC-ST-04', 6, 295),
      makeInv('RG-1019', 'PRD-019', 'LOC-ST-04', 7, 210),
      makeInv('RG-1021', 'PRD-021', 'LOC-ST-04', 8, 170),
      makeInv('PD-1022', 'PRD-022', 'LOC-ST-04', 7, 245),
      makeInv('PD-1024', 'PRD-024', 'LOC-ST-04', 6, 200),
      makeInv('AK-1029', 'PRD-029', 'LOC-ST-04', 8, 140)
    ];

    const stockTransfers = [
      {
        id: 'TRF-001',
        transferNumber: 'TRF-2026-0001',
        date: '2026-11-27',
        fromLocationId: 'LOC-WH-01',
        fromLocationName: 'Central Warehouse',
        toLocationId: 'LOC-ST-01',
        toLocationName: 'Park Street Store',
        status: 'Received',
        dispatchedAt: '2026-11-27T10:00:00.000Z',
        receivedAt: '2026-11-27T16:30:00.000Z',
        createdBy: 'Debashis Roy',
        notes: 'Weekend festive restock for Park Street',
        items: [
          { productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 6, receivedQty: 6, unitCost: 650 },
          { productId: 'PRD-011', sku: 'BG-1011', name: 'Kundan & Pearl Kada Pair', qty: 4, receivedQty: 4, unitCost: 570 }
        ]
      },
      {
        id: 'TRF-002',
        transferNumber: 'TRF-2026-0002',
        date: '2026-12-03',
        fromLocationId: 'LOC-WH-01',
        fromLocationName: 'Central Warehouse',
        toLocationId: 'LOC-ST-03',
        toLocationName: 'Gariahat Store',
        status: 'In Transit',
        dispatchedAt: '2026-12-03T11:30:00.000Z',
        receivedAt: null,
        createdBy: 'Debashis Roy',
        notes: 'Gariahat stock replenishment — courier dispatched',
        items: [
          { productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 4, receivedQty: 0, unitCost: 650 },
          { productId: 'PRD-006', sku: 'ER-1006', name: 'Meenakari Dome Jhumka', qty: 5, receivedQty: 0, unitCost: 255 }
        ]
      }
    ];

    const sales = [
      {
        id: 'SAL-001',
        invoiceNumber: 'INV-2026-0001',
        date: '2026-12-01',
        locationId: 'LOC-ST-01',
        locationName: 'Park Street Store',
        customerId: 'CUS-001',
        customerName: 'Sreemoyee Chatterjee',
        salesperson: 'Riya Dutta',
        status: 'Completed',
        items: [
          { productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 2, unitPrice: 1490, unitCost: 650, lineTotal: 2980, cogs: 1300 },
          { productId: 'PRD-006', sku: 'ER-1006', name: 'Meenakari Dome Jhumka', qty: 2, unitPrice: 650, unitCost: 255, lineTotal: 1300, cogs: 510 }
        ],
        grossSales: 4280,
        discountAmount: 280,
        netSales: 4000,
        taxRate: 3,
        taxAmount: 120,
        grandTotal: 4120,
        amountPaid: 4120,
        balanceDue: 0,
        cogsTotal: 1810,
        paymentBreakdown: [{ mode: 'UPI', amount: 4120 }]
      },
      {
        id: 'SAL-002',
        invoiceNumber: 'INV-2026-0002',
        date: '2026-12-02',
        locationId: 'LOC-ST-01',
        locationName: 'Park Street Store',
        customerId: 'CUS-003',
        customerName: 'Indrani Basu',
        salesperson: 'Riya Dutta',
        status: 'Completed',
        items: [
          { productId: 'PRD-025', sku: 'JS-1025', name: 'Maharani Bridal Kundan Necklace Set', qty: 1, unitPrice: 4490, unitCost: 1950, lineTotal: 4490, cogs: 1950 },
          { productId: 'PRD-011', sku: 'BG-1011', name: 'Kundan & Pearl Kada Pair', qty: 1, unitPrice: 1350, unitCost: 570, lineTotal: 1350, cogs: 570 }
        ],
        grossSales: 5840,
        discountAmount: 340,
        netSales: 5500,
        taxRate: 3,
        taxAmount: 165,
        grandTotal: 5665,
        amountPaid: 5665,
        balanceDue: 0,
        cogsTotal: 2520,
        paymentBreakdown: [{ mode: 'Card', amount: 4000 }, { mode: 'Cash', amount: 1665 }]
      },
      {
        id: 'SAL-003',
        invoiceNumber: 'INV-2026-0003',
        date: '2026-12-02',
        locationId: 'LOC-ST-02',
        locationName: 'Salt Lake Store',
        customerId: 'CUS-002',
        customerName: 'Priyanka Saha',
        salesperson: 'Sourav Chatterjee',
        status: 'Completed',
        items: [
          { productId: 'PRD-004', sku: 'NK-1004', name: 'Oxidised Afghani Coin Hasli', qty: 2, unitPrice: 750, unitCost: 310, lineTotal: 1500, cogs: 620 },
          { productId: 'PRD-007', sku: 'ER-1007', name: 'Oxidised Peacock Chandbali', qty: 2, unitPrice: 520, unitCost: 205, lineTotal: 1040, cogs: 410 }
        ],
        grossSales: 2540,
        discountAmount: 100,
        netSales: 2440,
        taxRate: 3,
        taxAmount: 73.2,
        grandTotal: 2513.2,
        amountPaid: 2513.2,
        balanceDue: 0,
        cogsTotal: 1030,
        paymentBreakdown: [{ mode: 'UPI', amount: 2513.2 }]
      },
      {
        id: 'SAL-004',
        invoiceNumber: 'INV-2026-0004',
        date: '2026-12-03',
        locationId: 'LOC-ST-03',
        locationName: 'Gariahat Store',
        customerId: null,
        customerName: 'Walk-in Customer',
        salesperson: 'Rituparna Das',
        status: 'Completed',
        items: [
          { productId: 'PRD-002', sku: 'NK-1002', name: 'Temple Matte Rani Haar', qty: 1, unitPrice: 1990, unitCost: 880, lineTotal: 1990, cogs: 880 },
          { productId: 'PRD-013', sku: 'BG-1013', name: 'Bengali Sankha-Pola Plated Bangle', qty: 2, unitPrice: 690, unitCost: 275, lineTotal: 1380, cogs: 550 }
        ],
        grossSales: 3370,
        discountAmount: 0,
        netSales: 3370,
        taxRate: 3,
        taxAmount: 101.1,
        grandTotal: 3471.1,
        amountPaid: 3471.1,
        balanceDue: 0,
        cogsTotal: 1430,
        paymentBreakdown: [{ mode: 'Cash', amount: 3471.1 }]
      },
      {
        id: 'SAL-005',
        invoiceNumber: 'INV-2026-0005',
        date: '2026-12-04',
        locationId: 'LOC-ST-04',
        locationName: 'New Town Store',
        customerId: 'CUS-005',
        customerName: 'Arpita Mukherjee',
        salesperson: 'Arjun Mukherjee',
        status: 'Completed',
        items: [
          { productId: 'PRD-005', sku: 'NK-1005', name: 'Rose Gold Minimalist Snake Chain', qty: 2, unitPrice: 590, unitCost: 225, lineTotal: 1180, cogs: 450 },
          { productId: 'PRD-017', sku: 'BR-1017', name: 'Rose Gold Clover Cuff', qty: 1, unitPrice: 740, unitCost: 295, lineTotal: 740, cogs: 295 },
          { productId: 'PRD-022', sku: 'PD-1022', name: 'AD Heart Pendant with Chain', qty: 1, unitPrice: 590, unitCost: 245, lineTotal: 590, cogs: 245 }
        ],
        grossSales: 2510,
        discountAmount: 110,
        netSales: 2400,
        taxRate: 3,
        taxAmount: 72,
        grandTotal: 2472,
        amountPaid: 2472,
        balanceDue: 0,
        cogsTotal: 990,
        paymentBreakdown: [{ mode: 'Card', amount: 2472 }]
      }
    ];

    const salesReturns = [
      {
        id: 'RET-001',
        returnNumber: 'RET-2026-0001',
        date: '2026-12-03',
        saleId: 'SAL-001',
        invoiceNumber: 'INV-2026-0001',
        locationId: 'LOC-ST-01',
        locationName: 'Park Street Store',
        customerId: 'CUS-001',
        customerName: 'Sreemoyee Chatterjee',
        reason: 'Clasp defect noticed after purchase',
        condition: 'Damaged',
        restockStatus: 'Damaged',
        items: [
          { productId: 'PRD-006', sku: 'ER-1006', name: 'Meenakari Dome Jhumka', qty: 1, unitPrice: 650, unitCost: 255, returnAmount: 650 }
        ],
        netReturnAmount: 650,
        taxRefundAmount: 19.5,
        totalRefundAmount: 669.5,
        refundMode: 'UPI'
      }
    ];

    const payments = [
      { id: 'PAY-001', paymentNumber: 'PAY-2026-0001', date: '2026-11-26', type: 'Supplier Payment', direction: 'Outflow', partyId: 'SUP-002', partyName: 'Jaipur Kundan House', referenceNumber: 'GRN-2026-0001', locationId: 'HEAD_OFFICE', mode: 'Bank Transfer', amount: 54768, status: 'Posted', sourceModule: 'CM-12', recordedBy: 'Nandini Sen (BR-08)' },
      { id: 'PAY-002', paymentNumber: 'PAY-2026-0002', date: '2026-12-01', type: 'Sales Receipt', direction: 'Inflow', partyId: 'CUS-001', partyName: 'Sreemoyee Chatterjee', referenceNumber: 'INV-2026-0001', locationId: 'LOC-ST-01', mode: 'UPI', amount: 4120, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' },
      { id: 'PAY-003', paymentNumber: 'PAY-2026-0003', date: '2026-12-02', type: 'Sales Receipt', direction: 'Inflow', partyId: 'CUS-003', partyName: 'Indrani Basu', referenceNumber: 'INV-2026-0002', locationId: 'LOC-ST-01', mode: 'Card', amount: 4000, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' },
      { id: 'PAY-004', paymentNumber: 'PAY-2026-0004', date: '2026-12-02', type: 'Sales Receipt', direction: 'Inflow', partyId: 'CUS-003', partyName: 'Indrani Basu', referenceNumber: 'INV-2026-0002', locationId: 'LOC-ST-01', mode: 'Cash', amount: 1665, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' },
      { id: 'PAY-005', paymentNumber: 'PAY-2026-0005', date: '2026-12-02', type: 'Sales Receipt', direction: 'Inflow', partyId: 'CUS-002', partyName: 'Priyanka Saha', referenceNumber: 'INV-2026-0003', locationId: 'LOC-ST-02', mode: 'UPI', amount: 2513.2, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' },
      { id: 'PAY-006', paymentNumber: 'PAY-2026-0006', date: '2026-12-03', type: 'Sales Receipt', direction: 'Inflow', partyId: null, partyName: 'Walk-in Customer', referenceNumber: 'INV-2026-0004', locationId: 'LOC-ST-03', mode: 'Cash', amount: 3471.1, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' },
      { id: 'PAY-007', paymentNumber: 'PAY-2026-0007', date: '2026-12-03', type: 'Sales Refund', direction: 'Outflow', partyId: 'CUS-001', partyName: 'Sreemoyee Chatterjee', referenceNumber: 'RET-2026-0001', originalInvoiceNumber: 'INV-2026-0001', locationId: 'LOC-ST-01', mode: 'UPI', amount: 669.5, status: 'Posted', sourceModule: 'CM-12', revenueAdjustment: 0, refundDetails: { returnNumber: 'RET-2026-0001', invoiceNumber: 'INV-2026-0001', isCashMovementOnly: true }, recordedBy: 'Nandini Sen (BR-08)' },
      { id: 'PAY-008', paymentNumber: 'PAY-2026-0008', date: '2026-12-04', type: 'Sales Receipt', direction: 'Inflow', partyId: 'CUS-005', partyName: 'Arpita Mukherjee', referenceNumber: 'INV-2026-0005', locationId: 'LOC-ST-04', mode: 'Card', amount: 2472, status: 'Posted', sourceModule: 'CM-10', recordedBy: 'Rohan Chatterjee (BR-07)' }
    ];

    const supplierPayables = [
      { id: 'SPAY-2026-0001', payableNumber: 'SPAY-2026-0001', date: '2026-11-25', supplierId: 'SUP-002', supplierName: 'Jaipur Kundan House', grnId: 'GRN-001', grnNumber: 'GRN-2026-0001', amount: 54768, status: 'Posted', sourceModule: 'CM-05', perUnitBasisConfirmed: true, recordedBy: 'System (CM-05 -> CM-12)' },
      { id: 'SPAY-2026-0002', payableNumber: 'SPAY-2026-0002', date: '2026-11-30', supplierId: 'SUP-003', supplierName: 'Rajkot Brass & Plating Works', grnId: 'GRN-002', grnNumber: 'GRN-2026-0002', amount: 13522, status: 'Posted', sourceModule: 'CM-05', perUnitBasisConfirmed: true, recordedBy: 'System (CM-05 -> CM-12)' }
    ];

    const expenses = [
      { id: 'EXP-001', expenseNumber: 'EXP-2026-0001', date: '2026-12-01', scope: 'Store', locationId: 'LOC-ST-01', locationName: 'Park Street Store', category: 'Packaging', description: 'Velvet jewellery pouches & branded bags', amount: 850, status: 'Posted', paymentStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-01', recordedBy: 'Ananya Sen', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-01', actor: 'Ananya Sen', at: '2026-12-01' }] },
      { id: 'EXP-002', expenseNumber: 'EXP-2026-0002', date: '2026-12-01', scope: 'Store', locationId: 'LOC-ST-01', locationName: 'Park Street Store', category: 'Utilities', description: 'Display lighting & electricity bill', amount: 1200, status: 'Posted', paymentStatus: 'Paid', mode: 'UPI', paymentDate: '2026-12-01', recordedBy: 'Ananya Sen', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'UPI', paymentDate: '2026-12-01', actor: 'Ananya Sen', at: '2026-12-01' }] },
      { id: 'EXP-003', expenseNumber: 'EXP-2026-0003', date: '2026-12-02', scope: 'Store', locationId: 'LOC-ST-02', locationName: 'Salt Lake Store', category: 'Maintenance', description: 'Glass showcase cleaning & hinge repair', amount: 450, status: 'Posted', paymentStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-02', recordedBy: 'Sourav Chatterjee', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-02', actor: 'Sourav Chatterjee', at: '2026-12-02' }] },
      { id: 'EXP-004', expenseNumber: 'EXP-2026-0004', date: '2026-12-02', scope: 'Store', locationId: 'LOC-ST-03', locationName: 'Gariahat Store', category: 'Packaging', description: 'Gift boxes & barcode hang-tags', amount: 620, status: 'Posted', paymentStatus: 'Paid', mode: 'UPI', paymentDate: '2026-12-02', recordedBy: 'Rituparna Das', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'UPI', paymentDate: '2026-12-02', actor: 'Rituparna Das', at: '2026-12-02' }] },
      { id: 'EXP-005', expenseNumber: 'EXP-2026-0005', date: '2026-12-03', scope: 'Store', locationId: 'LOC-ST-04', locationName: 'New Town Store', category: 'Transport', description: 'Local courier for display stands', amount: 380, status: 'Posted', paymentStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-03', recordedBy: 'Arjun Mukherjee', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'Cash', paymentDate: '2026-12-03', actor: 'Arjun Mukherjee', at: '2026-12-03' }] },
      { id: 'EXP-006', expenseNumber: 'EXP-2026-0006', date: '2026-12-01', scope: 'Head Office', locationId: 'HEAD_OFFICE', locationName: 'Head Office', category: 'Marketing', description: 'Winter wedding social media campaign', amount: 2400, status: 'Posted', paymentStatus: 'Paid', mode: 'Bank Transfer', paymentDate: '2026-12-01', recordedBy: 'Kaushik Mitra', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'Bank Transfer', paymentDate: '2026-12-01', actor: 'Kaushik Mitra', at: '2026-12-01' }] },
      { id: 'EXP-007', expenseNumber: 'EXP-2026-0007', date: '2026-12-02', scope: 'Head Office', locationId: 'HEAD_OFFICE', locationName: 'Head Office', category: 'Transport', description: 'Central warehouse inter-store van hire', amount: 1100, status: 'Posted', paymentStatus: 'Paid', mode: 'Bank Transfer', paymentDate: '2026-12-02', recordedBy: 'Debashis Roy', auditHistory: [{ action: 'CREATED', toStatus: 'Paid', mode: 'Bank Transfer', paymentDate: '2026-12-02', actor: 'Debashis Roy', at: '2026-12-02' }] },
      { id: 'EXP-008', expenseNumber: 'EXP-2026-0008', date: '2026-12-04', scope: 'Store', locationId: 'LOC-ST-01', locationName: 'Park Street Store', category: 'Utilities', description: 'Monthly internet & POS broadband bill (Unpaid)', amount: 950, status: 'Posted', paymentStatus: 'Unpaid', mode: null, paymentDate: null, recordedBy: 'Nandini Sen', auditHistory: [{ action: 'CREATED', toStatus: 'Unpaid', mode: null, paymentDate: null, actor: 'Nandini Sen', at: '2026-12-04' }] }
    ];

    const barcodeRecords = [
      { id: 'BC-001', date: '2026-11-25', grnNumber: 'GRN-2026-0001', sourceType: 'GRN', identityMode: 'SKU', unitIdentityRef: null, sku: 'NK-1001', productName: 'Floral Kundan Choker Necklace', barcode: 'CJ8901001', sellingPrice: 1490, copies: 30, template: 'DUAL_WING', status: 'Printed', printedBy: 'Subhajit Ghosh', action: 'Print', reprintCount: 0, reprintHistory: [] },
      { id: 'BC-002', date: '2026-11-30', grnNumber: 'GRN-2026-0002', sourceType: 'GRN', identityMode: 'SKU', unitIdentityRef: null, sku: 'ER-1006', productName: 'Meenakari Dome Jhumka', barcode: 'CJ8901006', sellingPrice: 650, copies: 30, template: 'DUAL_WING', status: 'Printed', printedBy: 'Subhajit Ghosh', action: 'Print', reprintCount: 0, reprintHistory: [] }
    ];

    const stockMovements = [
      { id: 'MOV-001', date: '2026-11-25', type: 'GRN_RECEIPT', reference: 'GRN-2026-0001', sku: 'NK-1001', locationId: 'LOC-WH-01', qtyChange: 30, bucket: 'available', note: 'Received from Jaipur Kundan House' },
      { id: 'MOV-002', date: '2026-11-27', type: 'TRANSFER_OUT', reference: 'TRF-2026-0001', sku: 'NK-1001', locationId: 'LOC-WH-01', qtyChange: -6, bucket: 'available', note: 'Dispatched to Park Street Store' },
      { id: 'MOV-003', date: '2026-11-27', type: 'TRANSFER_IN', reference: 'TRF-2026-0001', sku: 'NK-1001', locationId: 'LOC-ST-01', qtyChange: 6, bucket: 'available', note: 'Received from Central Warehouse' },
      { id: 'MOV-004', date: '2026-12-01', type: 'SALE', reference: 'INV-2026-0001', sku: 'NK-1001', locationId: 'LOC-ST-01', qtyChange: -2, bucket: 'available', note: 'Sold to Sreemoyee Chatterjee' },
      { id: 'MOV-005', date: '2026-12-03', type: 'TRANSFER_DISPATCH', reference: 'TRF-2026-0002', sku: 'NK-1001', locationId: 'LOC-ST-03', qtyChange: 4, bucket: 'inTransit', note: 'In transit from Central Warehouse' }
    ];

    const activityHistory = [
      { id: 'ACT-0001', type: 'GRN', reference: 'GRN-2026-0001', date: '2026-11-25', locationId: 'LOC-WH-01', locationName: 'Central Warehouse', status: 'Completed', summary: 'Completed GRN from Jaipur Kundan House (65 units, ₹54,768.00)' },
      { id: 'ACT-0002', type: 'Transfer', reference: 'TRF-2026-0001', date: '2026-11-27', locationId: 'LOC-ST-01', locationName: 'Park Street Store', status: 'Received', summary: 'Received 10 units from Central Warehouse' },
      { id: 'ACT-0003', type: 'GRN', reference: 'GRN-2026-0002', date: '2026-11-30', locationId: 'LOC-WH-01', locationName: 'Central Warehouse', status: 'Completed', summary: 'Completed GRN from Rajkot Brass & Plating Works (50 units, ₹13,522.00)' },
      { id: 'ACT-0004', type: 'Sale', reference: 'INV-2026-0001', date: '2026-12-01', locationId: 'LOC-ST-01', locationName: 'Park Street Store', status: 'Completed', summary: 'Sale to Sreemoyee Chatterjee (4 units, ₹4,120.00)' },
      { id: 'ACT-0005', type: 'Sale', reference: 'INV-2026-0002', date: '2026-12-02', locationId: 'LOC-ST-01', locationName: 'Park Street Store', status: 'Completed', summary: 'Sale to Indrani Basu (2 units, ₹5,665.00)' },
      { id: 'ACT-0006', type: 'Transfer', reference: 'TRF-2026-0002', date: '2026-12-03', locationId: 'LOC-ST-03', locationName: 'Gariahat Store', status: 'In Transit', summary: 'Dispatched 9 units from Central Warehouse to Gariahat Store' },
      { id: 'ACT-0007', type: 'Return', reference: 'RET-2026-0001', date: '2026-12-03', locationId: 'LOC-ST-01', locationName: 'Park Street Store', status: 'Damaged', summary: 'Return against INV-2026-0001 (1 unit ER-1006, ₹669.50 refunded)' },
      { id: 'ACT-0008', type: 'Sale', reference: 'INV-2026-0005', date: '2026-12-04', locationId: 'LOC-ST-04', locationName: 'New Town Store', status: 'Completed', summary: 'Sale to Arpita Mukherjee (4 units, ₹2,472.00)' }
    ];

    const alertRules = [
      { id: 'PENDING_APPROVAL', label: 'Pending Approvals', severity: 'Urgent', enabled: true, description: 'Documents awaiting authority (PO Pending Approval, Discrepancy/Adjustment Approval, Pricing Proposals)' },
      { id: 'PENDING_PO', label: 'Pending Purchase Orders', severity: 'Attention', enabled: true, description: 'Confirmed POs in Open or Partial status awaiting receipt (CM-04)' },
      { id: 'PENDING_GRN', label: 'Pending GRNs', severity: 'Attention', enabled: true, description: 'Draft GRNs started and not yet Completed (CM-05)' },
      { id: 'LOW_STOCK', label: 'Low Stock Alerts', severity: 'Urgent', enabled: true, description: 'Available stock at or below demo threshold (CJ-09 Open)' },
      { id: 'TRANSFER_AWAITING_RECEIPT', label: 'Transfers Awaiting Receipt', severity: 'Attention', enabled: true, description: 'Dispatched stock transfers In Transit (CM-08)' },
      { id: 'STOCK_DISCREPANCY', label: 'Stock Discrepancies', severity: 'Urgent', enabled: true, description: 'Open stock count/variance discrepancies not yet awaiting approval (CM-08)' },
      { id: 'UNSETTLED_PAYMENT', label: 'Unsettled Payments', severity: 'Attention', enabled: true, description: 'Customer AR > 0, Supplier AP > 0, or Unpaid Posted Expenses (CM-12)' }
    ];

    return {
      organisation: {
        id: 'ORG-CJ-01',
        name: 'Calcutta Jewellers',
        tradeName: 'Calcutta Jewellers (CJ)',
        businessType: 'Imitation & Plated Jewellery',
        legalEntityName: 'Calcutta Jewellers Retail Pvt. Ltd. (Demo)',
        legalEntityCode: 'LE-CJ-01',
        status: 'Active',
        notes: '',
        environmentLabel: 'DEMO ENVIRONMENT',
        currency: 'INR',
        currencySymbol: '₹'
      },
      config: {
        defaultTaxRatePct: 3,
        taxLabel: 'GST (Demo Imitation Jewellery — CJ-24 Open)',
        taxApplicable: true,
        maxDiscountPct: 15,
        costingMethod: 'FIFO',
        hoAllocationBasis: 'Equal per Active Store',
        barcodePrefix: 'CJ890',
        lowStockDefaultThreshold: 5,
        countFrequencyDays: 30,
        countVarianceTolerancePct: 2,
        allowDirectGrnWithoutPo: true,
        grnCostTolerancePct: null,
        poApprovalThreshold: 25000,
        adjustmentApprovalThreshold: 5000,
        expenseApprovalThreshold: 10000,
        refundApprovalThreshold: 5000,
        supplierPaymentApprovalThreshold: 25000,
        paymentModes: ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Other'],
        bankCashAccounts: [
          {
            id: 'BCA-CASH-MAIN',
            code: 'CASH-MAIN',
            name: 'Park Street Main Cash Till',
            kind: 'cash',
            status: 'Active',
            isDefault: true,
            locationId: 'LOC-ST-01',
            bankLabel: '',
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z'
          },
          {
            id: 'BCA-CASH-ST02',
            code: 'CASH-ST02',
            name: 'Gariahat Store Cash Till',
            kind: 'cash',
            status: 'Active',
            isDefault: false,
            locationId: 'LOC-ST-02',
            bankLabel: '',
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z'
          },
          {
            id: 'BCA-BANK-HDFC',
            code: 'BANK-HDFC',
            name: 'HDFC Current Account',
            kind: 'bank',
            status: 'Active',
            isDefault: true,
            locationId: null,
            bankLabel: 'HDFC Bank ••4821',
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z'
          },
          {
            id: 'BCA-BANK-ICICI',
            code: 'BANK-ICICI',
            name: 'ICICI Card/UPI Settlement A/C',
            kind: 'bank',
            status: 'Active',
            isDefault: false,
            locationId: null,
            bankLabel: 'ICICI Bank ••9104',
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z'
          }
        ],
        numberingSeries: { PO: 'PO-2026-', GRN: 'GRN-2026-', TRF: 'TRF-2026-', INV: 'INV-2026-', RET: 'RET-2026-', PAY: 'PAY-2026-', EXP: 'EXP-2026-', JV: 'JV-2026-', CNT: 'CNT-2026-', OB: 'OB-2026-', EXB: 'EXB-2026-' },
        adjustmentReasons: ['Damaged / Broken', 'Count Variance', 'Display Wear', 'Lost / Shrinkage', 'Found / Reconciled'],
        returnPolicy: { returnWindowDays: 14, allowedConditions: ['Available', 'Hold', 'Damaged'], requireReason: true },
        attributeSchema: { mandatory: ['Name', 'SKU', 'Category'], optional: ['Plating', 'StoneType', 'WeightGrams', 'Occasion'] },
        barcodeFormatMetadata: { allowedFields: ['Name', 'SKU', 'Barcode', 'SellingPrice'], templates: ['DUAL_WING', 'SINGLE_WING', 'HANG_TAG'] },
        locationModelSettings: { allowWarehouse: true, allowRetailStore: true, requireUniqueCode: true },
        auditPolicy: { logConfigChanges: true, logRoleChanges: true, logAccessEvents: true },
        sodMode: 'Standard',
        cm12Integrated: true,
        grnContributesPayable: true
      },
      pricingPolicy: {
        normalDiscountLimitPct: 15,
        beyondLimitRule: 'Discounts exceeding demo limit require independent approval (BR-04 / BR-03 / BR-01) at sale (SR-030).',
        demoLabel: 'Demo Threshold — CJ-25 / CJ-41 Open (not closed production law)',
        updatedAt: '2026-12-01',
        updatedBy: 'Vikramaditya Bose (BR-01)'
      },
      session: {
        activeLocationId: 'LOC-ST-01',
        activeUserId: 'USR-003'
      },
      counters: {
        'PO-2026': 3,
        'GRN-2026': 3,
        'TRF-2026': 2,
        'INV-2026': 5,
        'EST-2026': 0,
        'HOLD-2026': 0,
        'RET-2026': 1,
        'PAY-2026': 8,
        'EXP-2026': 8,
        'SPAY-2026': 2,
        'ACT': 8,
        'BC': 2,
        'MOV': 5,
        'PRD': 30,
        'SUP': 5,
        'CUS': 20,
        'LOC': 5,
        'JV-2026': 0,
        'CNT-2026': 0,
        'OB-2026': 0,
        'EXB-2026': 0,
        'IASEVT': 0,
        'BCA': 4
      },
      locations: locations,
      users: users,
      categories: categories,
      products: products,
      suppliers: suppliers,
      customers: customers,
      purchaseOrders: purchaseOrders,
      grns: grns,
      inventory: inventory,
      stockMovements: stockMovements,
      barcodeRecords: barcodeRecords,
      stockTransfers: stockTransfers,
      stockCounts: [],
      stockAdjustments: [],
      damagedDispositions: [],
      sales: sales,
      estimates: [],
      heldSales: [],
      priceProposals: [],
      priceHistory: [],
      salesReturns: salesReturns,
      payments: payments,
      supplierPayables: supplierPayables,
      expenses: expenses,
      activityHistory: activityHistory,
      notifications: [],
      alertRules: alertRules,
      alertReadState: {},
      alertRulesApproval: { approvedBy: 'USR-001', approvedAt: '2026-12-01' },
      configAuditLog: [
        { id: 'CFGAUD-0001', at: '2026-12-01', actor: 'Vikramaditya Bose (BR-01)', section: 'INITIAL_SEED', summary: 'Initialised Scope A demo configuration (CJ-24/41/42 Open)' }
      ],
      accounting: {
        coa: [
          { code: '1000', name: 'Cash on Hand', type: 'Asset', cashClass: true, restriction: 'Restricted', active: true, system: true, note: 'Store/HO cash drawer' },
          { code: '1010', name: 'Bank Accounts', type: 'Asset', bankClass: true, restriction: 'Restricted', active: true, system: true, note: 'Card/UPI/Bank settlement & bank master' },
          { code: '1100', name: 'Customer Receivables', type: 'Asset', controlType: 'AR', requiresParty: 'Customer', restriction: 'Restricted', active: true, system: true, note: 'Control -> customer sub-ledger (CM-09)' },
          { code: '1200', name: 'Inventory', type: 'Asset', controlType: 'INVENTORY', manualForbidden: true, restriction: 'Forbidden', active: true, system: true, note: 'Accounting value only (CM-07 SoT)' },
          { code: '1300', name: 'Supplier Advances', type: 'Asset', controlType: 'ADVANCE', restriction: 'Restricted', active: false, system: true, note: 'Out of initial release while CJ-34 Open' },
          { code: '2000', name: 'Supplier Payables', type: 'Liability', controlType: 'AP', requiresParty: 'Supplier', restriction: 'Restricted', active: true, system: true, note: 'Control -> supplier sub-ledger (CM-03)' },
          { code: '2010', name: 'Goods Received Not Invoiced (GRNI)', type: 'Liability', controlType: 'GRNI', restriction: 'Restricted', active: true, provisional: true, system: true, note: 'Provisional DEC-NEW-10 Option B; unused under Assumed A' },
          { code: '2100', name: 'Tax Payable', type: 'Liability', controlType: 'TAX', restriction: 'Restricted', active: true, system: true, note: 'CJ-24 / POL-04 provisional tax control' },
          { code: '2500', name: 'Expense Accruals / Unpaid Expenses', type: 'Liability', controlType: 'ACCRUAL', restriction: 'Allowed', active: true, system: true, note: 'OF-023 clearing for unpaid expenses' },
          { code: '3000', name: 'Owner Equity / Capital', type: 'Equity', restriction: 'Allowed', active: true, system: true, note: 'Minimal provisional POL-14' },
          { code: '3100', name: 'Retained Earnings', type: 'Equity', restriction: 'Allowed', active: true, system: true, note: 'Period close' },
          { code: '3900', name: 'Opening Balance Equity', type: 'Equity', obOnly: true, restriction: 'OB_ONLY', active: true, system: true, note: 'Cutover clearing (AE-023)' },
          { code: '4000', name: 'Sales', type: 'Income', restriction: 'Allowed', active: true, system: true, note: 'Gross/Net sales revenue' },
          { code: '4100', name: 'Sales Returns', type: 'Income', contra: true, restriction: 'Allowed', active: true, system: true, note: 'Contra income (PL-005 / CJ-36)' },
          { code: '4200', name: 'Sales Discounts', type: 'Income', contra: true, restriction: 'Allowed', active: true, system: true, note: 'Contra income (POL-05 Assumed)' },
          { code: '5000', name: 'Cost of Goods Sold', type: 'COGS', restriction: 'Allowed', active: true, system: true, note: 'From CM-07 FIFO on sale/return' },
          { code: '5100', name: 'Inventory Write-off / Adjust', type: 'Expense', restriction: 'Allowed', active: true, system: true, note: 'CJ-21 / POL-08 Open' },
          { code: '6000', name: 'Operating Expenses', type: 'Expense', restriction: 'Allowed', active: true, system: true, note: 'General store/ops expense (CJ-33 Assumed)' },
          { code: '6010', name: 'Rent & Utilities', type: 'Expense', restriction: 'Allowed', active: true, system: true, note: 'Store rent & utilities' },
          { code: '6020', name: 'Staff & Store Operations', type: 'Expense', restriction: 'Allowed', active: true, system: true, note: 'Staff & store ops' },
          { code: '6100', name: 'HO Expenses', type: 'Expense', restriction: 'Allowed', active: true, system: true, note: 'HO visible; allocation CJ-32 Open' }
        ],
        periods: [
          { id: 'PRD-2026-11', name: 'Nov 2026', startDate: '2026-11-01', endDate: '2026-11-30', status: 'Open', lockedAt: null, lockedBy: null },
          { id: 'PRD-2026-12', name: 'Dec 2026', startDate: '2026-12-01', endDate: '2026-12-31', status: 'Open', lockedAt: null, lockedBy: null },
          { id: 'PRD-2027-01', name: 'Jan 2027', startDate: '2027-01-01', endDate: '2027-01-31', status: 'Open', lockedAt: null, lockedBy: null }
        ],
        journals: [],
        events: [],
        openingBalanceCutover: {
          status: 'Incomplete',
          completedAt: null,
          completedBy: null,
          checklist: {
            cashBank: false,
            ar: false,
            ap: false,
            inventory: false,
            equity: false
          }
        },
        exportBatches: [],
        auditTrail: [],
        config: {
          purchaseRecognitionMode: 'A',
          journalApprovalThreshold: 25000,
          thresholdNote: 'CJ-41 Open — demo placeholder only',
          externalSystemName: 'Unnamed (CJ-37 Open)'
        }
      }
    };
  }

  BOP.createSeedData = createSeedData;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP;
  }
})(typeof window !== 'undefined' ? window : globalThis);
