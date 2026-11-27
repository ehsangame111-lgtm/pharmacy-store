import fs from 'fs';

let content = fs.readFileSync('admin/app/page.tsx', 'utf-8');

const cityHandlerBlock = `  // City Handlers
  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim()) {
      toast.error("نام شهر الزامی است.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cityName.trim(),
          province: cityProvince.trim() || cityName.trim(),
          deliveryFee: Number(cityFee) || 0,
          estimatedHours: cityHours.trim() || "۱ الی ۳ ساعت (اکسپرس)",
          isActive: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(\`شهر \${cityName} با موفقیت به لیست اضافه شد!\`);
        setIsAddCityOpen(false);
        setCityName("");
        setCityProvince("");
        setCityFee("45000");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت شهر جدید");
      }
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleCity = async (city: any) => {
    try {
      const res = await fetch("/api/cities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: city.id,
          isActive: !city.isActive,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(\`وضعیت شهر \${city.name} به‌روز شد.\`);
        fetchData();
      } else {
        toast.error(data.error || "خطا در تغییر وضعیت");
      }
    } catch {
      toast.error("خطا در تغییر وضعیت شهر");
    }
  };

  const handleDeleteCity = async (id: string, name: string) => {
    if (!confirm(\`آیا از حذف شهر «\${name}» اطمینان دارید؟\`)) return;
    try {
      const res = await fetch(\`/api/cities?id=\${id}\`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success(\`شهر «\${name}» با موفقیت حذف گردید.\`);
        fetchData();
      } else {
        toast.error(data.error || "خطا در حذف شهر");
      }
    } catch {
      toast.error("خطا در حذف شهر");
    }
  };`;

// Replace all occurrences with empty string, then place it ONCE right before `// Delete handlers`
content = content.replaceAll(cityHandlerBlock, '');
content = content.replace('  // Delete handlers', cityHandlerBlock + '\n\n  // Delete handlers');

fs.writeFileSync('admin/app/page.tsx', content, 'utf-8');
console.log('Fixed admin duplicates!');
