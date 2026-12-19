-- Departments and sections from the client's sketch; demo products are flagged is_demo and can be deleted from /admin/products
insert into sn_departments(slug,name_ar,name_en,tagline,accent,sort) values
('skin','العناية بالبشرة','Skin Care','سيرومات، كريمات، غسولات وأقنعة احترافية','#E6CFA0',1),
('hair','العناية بالشعر','Hair Care','شركات الشعر وأجهزة الشعر','#C9A96E',2),
('nails','العناية بالأظافر','Nail Care','طلاء، مناكير جل، أجهزة ومواد أولية','#D9A6A0',3),
('lashes','الرموش','Eyelash','رموش، لواصق ومستلزمات التركيب','#BDB4A6',4),
('devices','أجهزة التجميل','Beauty Devices','أجهزة البشرة وأجهزة الليزر','#A9C2CC',5),
('salon','مستلزمات الصالونات','Salon Equipment','الأدوات والمعدات الخاصة بالصالونات','#C9A96E',6)
on conflict (slug) do nothing;
-- sections: hair (hair-brands, hair-devices), nails (nail-brands, nail-devices, gel-polish, regular-polish, disposables, accessories, raw-materials), devices (skin-devices, laser)
