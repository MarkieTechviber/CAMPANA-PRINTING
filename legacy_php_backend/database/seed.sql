USE campanas_printing_portal;

INSERT INTO users (full_name, email, password_hash, contact_number, role) VALUES
('Campanas Staff', 'admin@campanas-printing.test', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Local counter', 'admin'),
('Markie Campanas', 'markie@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0917 000 2026', 'client'),
('Juan Dela Cruz', 'juan@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0918 123 4567', 'client')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), contact_number = VALUES(contact_number), role = VALUES(role);

INSERT INTO services (slug, name, description, price_range, accepted_files) VALUES
('document-printing', 'Document Printing', 'School documents, reports, resumes, forms, modules, and everyday print jobs.', 'From PHP 2/page', JSON_ARRAY('PDF', 'DOCX', 'PPTX', 'JPG', 'PNG')),
('photocopying', 'Photocopying', 'Physical or digital document copying with color, side, and size options.', 'From PHP 1.50/page', JSON_ARRAY('PDF', 'DOCX', 'JPG', 'PNG')),
('scanning', 'Scanning', 'Turn physical documents into PDF, JPG, or PNG files for download, email, USB, or pickup.', 'Staff review', JSON_ARRAY()),
('lamination', 'Lamination', 'Protect IDs, certificates, photos, and printed documents with clean lamination.', 'From PHP 20', JSON_ARRAY('PDF', 'JPG', 'PNG', 'DOCX')),
('binding', 'Binding', 'Spiral, ring, soft, or hard binding for research papers, portfolios, and reports.', 'From PHP 50', JSON_ARRAY('PDF', 'DOCX')),
('layout-formatting', 'Layout / Digital Formatting', 'Resume, certificate, invitation, poster, and document formatting help.', 'Staff review', JSON_ARRAY('PDF', 'DOCX', 'PPTX', 'JPG', 'PNG')),
('business-prints', 'Business Prints', 'Flyers, brochures, posters, tarpaulins, business cards, and promotional materials.', 'Staff review', JSON_ARRAY('PDF', 'JPG', 'PNG', 'AI', 'PSD')),
('custom-rush-order', 'Custom / Rush Order', 'Urgent jobs, mixed services, and requests that need staff review.', 'Staff review', JSON_ARRAY('PDF', 'DOCX', 'PPTX', 'JPG', 'PNG'))
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  price_range = VALUES(price_range),
  accepted_files = VALUES(accepted_files),
  is_active = 1;

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'printColor', 'Print color', 'select', JSON_ARRAY('Black & white', 'Colored'), 'Black & white', 1 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'paperSize', 'Paper size', 'select', JSON_ARRAY('A4', 'Short', 'Long', 'Custom'), 'A4', 1 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'printSide', 'Print side', 'select', JSON_ARRAY('One-sided', 'Back-to-back'), 'One-sided', 0 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'copies', 'Number of copies', 'number', NULL, '1', 1 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'pageRange', 'Page range', 'text', NULL, 'All pages', 0 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'paperType', 'Paper type', 'select', JSON_ARRAY('Normal', 'Photo paper', 'Special paper'), 'Normal', 0 FROM services WHERE slug = 'document-printing'
UNION ALL SELECT id, 'finishing', 'Finishing', 'select', JSON_ARRAY('Staple', 'Clip', 'None'), 'None', 0 FROM services WHERE slug = 'document-printing';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'copyType', 'Copy type', 'select', JSON_ARRAY('Black & white', 'Colored'), 'Black & white', 0 FROM services WHERE slug = 'photocopying'
UNION ALL SELECT id, 'paperSize', 'Paper size', 'select', JSON_ARRAY('A4', 'Short', 'Long'), 'Short', 0 FROM services WHERE slug = 'photocopying'
UNION ALL SELECT id, 'copies', 'Number of copies', 'number', NULL, '1', 0 FROM services WHERE slug = 'photocopying'
UNION ALL SELECT id, 'documentSource', 'Document source', 'select', JSON_ARRAY('I will bring original', 'I will upload file'), 'I will bring original', 0 FROM services WHERE slug = 'photocopying'
UNION ALL SELECT id, 'copySide', 'Copy side', 'select', JSON_ARRAY('One-sided', 'Back-to-back'), 'One-sided', 0 FROM services WHERE slug = 'photocopying'
UNION ALL SELECT id, 'specialRequest', 'Special request', 'select', JSON_ARRAY('None', 'ID copy', 'Enlarge', 'Reduce'), 'None', 0 FROM services WHERE slug = 'photocopying';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'scanOutput', 'Scan output', 'select', JSON_ARRAY('PDF', 'JPG', 'PNG'), 'PDF', 0 FROM services WHERE slug = 'scanning'
UNION ALL SELECT id, 'scanType', 'Scan type', 'select', JSON_ARRAY('Black & white', 'Colored'), 'Colored', 0 FROM services WHERE slug = 'scanning'
UNION ALL SELECT id, 'quality', 'Quality', 'select', JSON_ARRAY('Standard', 'High quality'), 'Standard', 0 FROM services WHERE slug = 'scanning'
UNION ALL SELECT id, 'estimatedPages', 'Estimated pages', 'number', NULL, '1', 0 FROM services WHERE slug = 'scanning'
UNION ALL SELECT id, 'deliveryMethod', 'Delivery method', 'select', JSON_ARRAY('Download', 'Email', 'USB', 'Pickup'), 'Download', 0 FROM services WHERE slug = 'scanning';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'laminationSize', 'Lamination size', 'select', JSON_ARRAY('ID size', 'A4', 'Short', 'Long', 'Custom'), 'ID size', 0 FROM services WHERE slug = 'lamination'
UNION ALL SELECT id, 'quantity', 'Quantity', 'number', NULL, '1', 0 FROM services WHERE slug = 'lamination'
UNION ALL SELECT id, 'itemType', 'Item type', 'select', JSON_ARRAY('ID', 'Certificate', 'Document', 'Photo'), 'ID', 0 FROM services WHERE slug = 'lamination'
UNION ALL SELECT id, 'cuttingOption', 'Cutting option', 'select', JSON_ARRAY('Standard cut', 'With border'), 'Standard cut', 0 FROM services WHERE slug = 'lamination'
UNION ALL SELECT id, 'source', 'Source', 'select', JSON_ARRAY('I will bring item', 'Print first then laminate'), 'Print first then laminate', 0 FROM services WHERE slug = 'lamination';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'bindingType', 'Binding type', 'select', JSON_ARRAY('Spiral', 'Ring', 'Soft bind', 'Hard bind'), 'Spiral', 0 FROM services WHERE slug = 'binding'
UNION ALL SELECT id, 'documentSize', 'Document size', 'select', JSON_ARRAY('A4', 'Short', 'Long'), 'A4', 0 FROM services WHERE slug = 'binding'
UNION ALL SELECT id, 'sets', 'Number of sets', 'number', NULL, '1', 0 FROM services WHERE slug = 'binding'
UNION ALL SELECT id, 'coverOption', 'Cover option', 'select', JSON_ARRAY('Clear cover', 'Colored cover', 'No cover'), 'Clear cover', 0 FROM services WHERE slug = 'binding'
UNION ALL SELECT id, 'printIncluded', 'Print included', 'select', JSON_ARRAY('Print + Bind', 'Bind only'), 'Print + Bind', 0 FROM services WHERE slug = 'binding'
UNION ALL SELECT id, 'estimatedPageCount', 'Estimated page count', 'number', NULL, '20', 0 FROM services WHERE slug = 'binding';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'designType', 'Design type', 'select', JSON_ARRAY('Resume', 'Certificate', 'Invitation', 'Poster', 'Document format'), 'Resume', 0 FROM services WHERE slug = 'layout-formatting'
UNION ALL SELECT id, 'stylePreference', 'Style preference', 'select', JSON_ARRAY('Formal', 'Modern', 'Simple', 'Colorful'), 'Modern', 0 FROM services WHERE slug = 'layout-formatting'
UNION ALL SELECT id, 'size', 'Size', 'select', JSON_ARRAY('A4', 'Letter', 'Poster size', 'Custom'), 'A4', 0 FROM services WHERE slug = 'layout-formatting'
UNION ALL SELECT id, 'textContent', 'Text content', 'textarea', NULL, NULL, 0 FROM services WHERE slug = 'layout-formatting'
UNION ALL SELECT id, 'revisionOption', 'Revision option', 'select', JSON_ARRAY('Basic revision', 'Extra revision'), 'Basic revision', 0 FROM services WHERE slug = 'layout-formatting';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'productType', 'Product type', 'select', JSON_ARRAY('Flyer', 'Brochure', 'Poster', 'Tarpaulin', 'Business card'), 'Flyer', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'size', 'Size', 'select', JSON_ARRAY('A4', 'A5', 'Custom size'), 'A4', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'printColor', 'Print color', 'select', JSON_ARRAY('Full color', 'Black & white'), 'Full color', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'quantity', 'Quantity', 'number', NULL, '50', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'material', 'Material', 'select', JSON_ARRAY('Standard', 'Glossy', 'Thick paper'), 'Standard', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'designIncluded', 'Design status', 'select', JSON_ARRAY('I have design', 'I need design help'), 'I have design', 0 FROM services WHERE slug = 'business-prints'
UNION ALL SELECT id, 'finishing', 'Finishing', 'select', JSON_ARRAY('Cutting', 'Lamination', 'None'), 'Cutting', 0 FROM services WHERE slug = 'business-prints';

INSERT IGNORE INTO service_options (service_id, option_key, label, field_type, options_json, default_value, is_required)
SELECT id, 'requestType', 'Request type', 'select', JSON_ARRAY('Custom printing', 'Urgent printing', 'Mixed service'), 'Custom printing', 0 FROM services WHERE slug = 'custom-rush-order'
UNION ALL SELECT id, 'description', 'Describe request', 'textarea', NULL, NULL, 0 FROM services WHERE slug = 'custom-rush-order'
UNION ALL SELECT id, 'rushLevel', 'Rush level', 'select', JSON_ARRAY('Normal', 'Urgent', 'Same Day'), 'Urgent', 0 FROM services WHERE slug = 'custom-rush-order'
UNION ALL SELECT id, 'contactPreference', 'Contact preference', 'select', JSON_ARRAY('Chat', 'Call', 'Email'), 'Chat', 0 FROM services WHERE slug = 'custom-rush-order'
UNION ALL SELECT id, 'budgetRange', 'Optional budget range', 'text', NULL, NULL, 0 FROM services WHERE slug = 'custom-rush-order';

INSERT INTO inventory_items (name, unit, stock, low_stock_at) VALUES
('Bond Paper', 'reams', 14, 5),
('Photo Paper', 'packs', 6, 3),
('Printer Ink', 'bottles', 9, 4),
('Lamination Film', 'packs', 3, 4),
('Binding Rings', 'boxes', 8, 3),
('Clear Covers', 'packs', 5, 2),
('Tarpaulin Material', 'rolls', 2, 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

SET @admin_id = (SELECT id FROM users WHERE email = 'admin@campanas-printing.test');
SET @markie_id = (SELECT id FROM users WHERE email = 'markie@example.com');
SET @juan_id = (SELECT id FROM users WHERE email = 'juan@example.com');
SET @document_service_id = (SELECT id FROM services WHERE slug = 'document-printing');
SET @lamination_service_id = (SELECT id FROM services WHERE slug = 'lamination');
SET @binding_service_id = (SELECT id FROM services WHERE slug = 'binding');

INSERT INTO orders
  (order_code, client_id, service_id, status, payment_status, payment_method, deadline, rush_level, special_instructions, claim_code)
VALUES
  ('CPS-2026-0041', @juan_id, @document_service_id, 'Pending Review', 'Pay In Store', 'Pay In Store', DATE_ADD(NOW(), INTERVAL 6 HOUR), 'Urgent', 'Please staple the copies.', NULL),
  ('CPS-2026-0042', @markie_id, @lamination_service_id, 'Waiting for Approval', 'Unpaid', 'Pay Online', DATE_ADD(NOW(), INTERVAL 1 DAY), 'Normal', 'Please keep the edges clean.', NULL),
  ('CPS-2026-0043', @markie_id, @binding_service_id, 'In Production', 'Paid', 'Pay Online', DATE_ADD(NOW(), INTERVAL 8 HOUR), 'Normal', 'Use clear front cover and black back cover.', NULL)
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  payment_status = VALUES(payment_status),
  payment_method = VALUES(payment_method),
  deadline = VALUES(deadline),
  rush_level = VALUES(rush_level),
  special_instructions = VALUES(special_instructions),
  claim_code = VALUES(claim_code);

SET @order_41 = (SELECT id FROM orders WHERE order_code = 'CPS-2026-0041');
SET @order_42 = (SELECT id FROM orders WHERE order_code = 'CPS-2026-0042');
SET @order_43 = (SELECT id FROM orders WHERE order_code = 'CPS-2026-0043');

DELETE FROM feedback WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM payments WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM quotations WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM messages WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM status_history WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM internal_notes WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM uploaded_files WHERE order_id IN (@order_41, @order_42, @order_43);
DELETE FROM order_items WHERE order_id IN (@order_41, @order_42, @order_43);

INSERT INTO order_items (order_id, option_key, option_label, option_value) VALUES
(@order_41, 'printColor', 'Print color', 'Colored'),
(@order_41, 'paperSize', 'Paper size', 'A4'),
(@order_41, 'printSide', 'Print side', 'One-sided'),
(@order_41, 'copies', 'Number of copies', '3'),
(@order_41, 'finishing', 'Finishing', 'Staple'),
(@order_42, 'laminationSize', 'Lamination size', 'ID size'),
(@order_42, 'quantity', 'Quantity', '2'),
(@order_42, 'itemType', 'Item type', 'ID'),
(@order_42, 'source', 'Source', 'Print first then laminate'),
(@order_43, 'bindingType', 'Binding type', 'Spiral'),
(@order_43, 'documentSize', 'Document size', 'A4'),
(@order_43, 'sets', 'Number of sets', '1'),
(@order_43, 'estimatedPageCount', 'Estimated page count', '68');

INSERT INTO uploaded_files (order_id, original_name, stored_name, mime_type, file_size) VALUES
(@order_41, 'research_paper.pdf', 'sample_research_paper.pdf', 'application/pdf', 1843200),
(@order_42, 'student_id_front.png', 'sample_student_id_front.png', 'image/png', 524000),
(@order_43, 'thesis_final.pdf', 'sample_thesis_final.pdf', 'application/pdf', 3910000);

INSERT INTO quotations (order_id, amount, notes, sent_by, approved_at) VALUES
(@order_42, 95.00, 'Includes printing two ID copies and lamination.', @admin_id, NULL),
(@order_43, 245.00, 'Includes 68 pages, clear cover, black back cover, and spiral binding.', @admin_id, DATE_SUB(NOW(), INTERVAL 2 DAY));

INSERT INTO payments (order_id, method, reference_number, status, verified_by, verified_at) VALUES
(@order_43, 'GCash', 'GCASH-884201', 'Paid', @admin_id, DATE_SUB(NOW(), INTERVAL 2 DAY));

INSERT INTO messages (order_id, sender_id, body) VALUES
(@order_41, @juan_id, 'Please let me know if the file is complete.'),
(@order_42, @admin_id, 'Quotation sent. Please approve if everything looks good.');

INSERT INTO internal_notes (order_id, admin_id, note) VALUES
(@order_42, @admin_id, 'Check image resolution before printing.'),
(@order_43, @admin_id, 'Deduct binding ring and A4 paper after release.');

INSERT INTO status_history (order_id, status, note, actor_id, created_at) VALUES
(@order_41, 'Pending Review', 'Order submitted by client.', @juan_id, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(@order_42, 'Pending Review', 'Order submitted by client.', @markie_id, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(@order_42, 'Waiting for Approval', 'Quotation sent by staff.', @admin_id, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(@order_43, 'Pending Review', 'Order submitted by client.', @markie_id, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(@order_43, 'Waiting for Approval', 'Quotation sent by staff.', @admin_id, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(@order_43, 'Waiting for Payment', 'Quotation approved by client.', @markie_id, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(@order_43, 'In Production', 'Payment verified. Production started.', @admin_id, DATE_SUB(NOW(), INTERVAL 2 DAY));
