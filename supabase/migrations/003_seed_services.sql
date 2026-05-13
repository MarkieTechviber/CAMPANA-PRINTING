-- Seed services and inventory for Campanas Printing Services

insert into public.services (id, name, short_name, description, price_label, category, accepted_file_types, is_active, display_order) values
('11111111-1111-4111-8111-111111111111','Document Printing','Printing','School documents, reports, resumes, forms, modules, and everyday print jobs.','From PHP 2/page','printing',array['PDF','DOCX','PPTX','JPG','PNG'],true,1),
('22222222-2222-4222-8222-222222222222','Photocopying','Copying','Physical or digital document copying with color, side, and size options.','From PHP 1.50/page','copying',array['PDF','DOCX','JPG','PNG'],true,2),
('33333333-3333-4333-8333-333333333333','Scanning','Scanning','Turn physical documents into PDF, JPG, or PNG files for download, email, USB, or pickup.','Staff review','scanning',array[]::text[],true,3),
('44444444-4444-4444-8444-444444444444','Lamination','Lamination','Protect IDs, certificates, photos, and printed documents with clean lamination.','From PHP 20','finishing',array['PDF','JPG','PNG','DOCX'],true,4),
('55555555-5555-4555-8555-555555555555','Binding','Binding','Spiral, ring, soft, or hard binding for research papers, portfolios, and reports.','From PHP 50','finishing',array['PDF','DOCX'],true,5),
('66666666-6666-4666-8666-666666666666','Layout / Digital Formatting','Layout','Resume, certificate, invitation, poster, and document formatting help.','Staff review','design',array['PDF','DOCX','PPTX','JPG','PNG'],true,6),
('77777777-7777-4777-8777-777777777777','Business Prints','Business','Flyers, brochures, posters, tarpaulins, business cards, and promotional materials.','Staff review','business',array['PDF','JPG','PNG'],true,7),
('88888888-8888-4888-8888-888888888888','Custom / Rush Order','Custom','Urgent jobs, mixed services, and requests that need staff review.','Staff review','custom',array['PDF','DOCX','PPTX','JPG','PNG'],true,8)
on conflict (id) do update set
name = excluded.name,
short_name = excluded.short_name,
description = excluded.description,
price_label = excluded.price_label,
category = excluded.category,
accepted_file_types = excluded.accepted_file_types,
is_active = excluded.is_active,
display_order = excluded.display_order,
updated_at = now();

-- Document Printing options
insert into public.service_options (service_id, option_key, label, option_type, choices, default_value, is_required, display_order) values
('11111111-1111-4111-8111-111111111111','printColor','Print color','select','["Black & white","Colored"]','"Black & white"',true,1),
('11111111-1111-4111-8111-111111111111','paperSize','Paper size','select','["A4","Short","Long","Custom"]','"A4"',true,2),
('11111111-1111-4111-8111-111111111111','printSide','Print side','select','["One-sided","Back-to-back"]','"One-sided"',false,3),
('11111111-1111-4111-8111-111111111111','copies','Number of copies','number','[]','1',true,4),
('11111111-1111-4111-8111-111111111111','pageRange','Page range','text','[]','"All pages"',false,5),
('11111111-1111-4111-8111-111111111111','paperType','Paper type','select','["Normal","Photo paper","Special paper"]','"Normal"',false,6),
('11111111-1111-4111-8111-111111111111','finishing','Finishing','select','["Staple","Clip","None"]','"None"',false,7),
-- Photocopying
('22222222-2222-4222-8222-222222222222','copyType','Copy type','select','["Black & white","Colored"]','"Black & white"',false,1),
('22222222-2222-4222-8222-222222222222','paperSize','Paper size','select','["A4","Short","Long"]','"Short"',false,2),
('22222222-2222-4222-8222-222222222222','copies','Number of copies','number','[]','1',false,3),
('22222222-2222-4222-8222-222222222222','documentSource','Document source','select','["I will bring original","I will upload file"]','"I will bring original"',false,4),
('22222222-2222-4222-8222-222222222222','copySide','Copy side','select','["One-sided","Back-to-back"]','"One-sided"',false,5),
-- Scanning
('33333333-3333-4333-8333-333333333333','scanOutput','Scan output','select','["PDF","JPG","PNG"]','"PDF"',false,1),
('33333333-3333-4333-8333-333333333333','scanType','Scan type','select','["Black & white","Colored"]','"Colored"',false,2),
('33333333-3333-4333-8333-333333333333','quality','Quality','select','["Standard","High quality"]','"Standard"',false,3),
('33333333-3333-4333-8333-333333333333','estimatedPages','Estimated pages','number','[]','1',false,4),
('33333333-3333-4333-8333-333333333333','deliveryMethod','Delivery method','select','["Download","Email","USB","Pickup"]','"Pickup"',false,5),
-- Lamination
('44444444-4444-4444-8444-444444444444','laminationSize','Lamination size','select','["ID size","A4","Short","Long","Custom"]','"ID size"',false,1),
('44444444-4444-4444-8444-444444444444','quantity','Quantity','number','[]','1',false,2),
('44444444-4444-4444-8444-444444444444','itemType','Item type','select','["ID","Certificate","Document","Photo"]','"ID"',false,3),
('44444444-4444-4444-8444-444444444444','cuttingOption','Cutting option','select','["Standard cut","With border"]','"Standard cut"',false,4),
-- Binding
('55555555-5555-4555-8555-555555555555','bindingType','Binding type','select','["Spiral","Ring","Soft bind","Hard bind"]','"Spiral"',false,1),
('55555555-5555-4555-8555-555555555555','documentSize','Document size','select','["A4","Short","Long"]','"A4"',false,2),
('55555555-5555-4555-8555-555555555555','sets','Number of sets','number','[]','1',false,3),
('55555555-5555-4555-8555-555555555555','coverOption','Cover option','select','["Clear cover","Colored cover","None"]','"Clear cover"',false,4),
-- Layout / Business / Custom
('66666666-6666-4666-8666-666666666666','designType','Design type','select','["Resume","Certificate","Invitation","Poster","Document layout"]','"Document layout"',false,1),
('66666666-6666-4666-8666-666666666666','instructions','Design instructions','textarea','[]','""',false,2),
('77777777-7777-4777-8777-777777777777','businessPrintType','Print type','select','["Flyer","Brochure","Poster","Tarpaulin","Business card"]','"Flyer"',false,1),
('77777777-7777-4777-8777-777777777777','quantity','Quantity','number','[]','1',false,2),
('88888888-8888-4888-8888-888888888888','requestType','Request type','select','["Rush printing","Mixed services","Special request"]','"Special request"',false,1),
('88888888-8888-4888-8888-888888888888','details','Request details','textarea','[]','""',true,2)
on conflict do nothing;

insert into public.inventory_items (name, unit, stock, low_stock_alert, category) values
('Bond Paper','reams',14,5,'paper'),
('Photo Paper','packs',6,3,'paper'),
('Printer Ink','bottles',9,4,'ink'),
('Lamination Film','packs',3,4,'lamination'),
('Binding Rings','boxes',8,3,'binding'),
('Clear Covers','packs',5,2,'binding'),
('Tarpaulin Material','rolls',2,1,'large-format')
on conflict do nothing;
