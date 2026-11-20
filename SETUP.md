# Kadr: evdə quraşdırma (Phase 2)

Bu faylda yalnız **sənin etməli olduğun** addımlar var. Kod hazırdır, Supabase bazası (11 cədvəl, RLS, `portfolio` bucket) artıq qurulub.

---

## 1. Layihəni işə sal (5 dəqiqə)

```bash
cd kadr
npm install
npm run dev
```

http://localhost:3000 ünvanını aç.

`.env.local` faylı artıq doludur. Bu açarlar ictimaidir, brauzerdə görünmələri təhlükəsizdir:

```
NEXT_PUBLIC_SUPABASE_URL=https://iabnxjuoqrfjamcqznjj.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_Z5NP...WSn0
```

> **Secret key lazım deyil.** Bütün əməliyyatlar Row Level Security ilə qorunur. Secret key-i heç yerə yazma və heç kimə göndərmə.

Bu iki sətri silsən, sayt yenə **demo rejimində** (nümunə məlumatla) işləyəcək.

---

## 2. Supabase-də giriş linklərini icazəli et (2 dəqiqə)

Qeydiyyat e-poçtundakı link sayta qayıda bilsin deyə:

1. https://supabase.com/dashboard/project/iabnxjuoqrfjamcqznjj/auth/url-configuration
2. **Site URL:** hələlik `http://localhost:3000`. Vercel-ə deploy edəndən sonra onu `https://SƏNİN-LAYİHƏN.vercel.app` ilə əvəz et.
3. **Redirect URLs** bölməsində **Add URL** ilə bu ikisini əlavə et:
   - `http://localhost:3000/**`
   - `https://*.vercel.app/**`
4. **Save**.

**Test zamanı məsləhət:** Supabase-in pulsuz e-poçt xidmətinin saatlıq limiti çox aşağıdır (bir neçə məktub). Test edərkən təsdiq məktubunu söndürə bilərsən: **Authentication → Sign In / Providers → Email → "Confirm email"** seçimini söndür. Real istifadəyə keçməzdən əvvəl yenidən aktiv et.

---

## 3. Özünü admin et (1 dəqiqə)

1. Saytda **Sign in → Create account** ilə adi hesab aç.
2. Supabase-də **SQL Editor → New query** aç və öz e-poçtunla bunu işlət:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'SƏNİN@EMAIL.COM');
```

3. Saytdan çıx və yenidən daxil ol. Yuxarıda **Admin** linki görünəcək.

Bu SQL yalnız SQL Editor-dan işləyir. Saytdan heç kim özünü admin edə bilmir.

---

## 4. Tam axını yoxla (10 dəqiqə)

Əsas brauzerdə admin kimi, gizli (incognito) pəncərədə isə başqa e-poçtla aşağıdakı hesabları aç:

| # | Kim | Nə et | Gözlənilən nəticə |
|---|-----|-------|-------------------|
| 1 | Fotoqraf | "A photographer" seçərək qeydiyyatdan keç | Studio açılır, "Set up your profile" görünür |
| 2 | Fotoqraf | Profili doldur → **Create profile** | "Saved…" yazısı, status "In review" |
| 3 | Fotoqraf | Portfolio → 2-3 şəkil yüklə | "Uploading" → "Review" və "Awaiting approval" etiketləri |
| 4 | Fotoqraf | Şəklə klik → təsvir yaz → **Save and mark reviewed** | "Saved. The photo goes live once an admin approves it." |
| 5 | Admin | /admin → Photographers → **Approve** | Status "Active" olur |
| 6 | Admin | Moderation → **Approve** (hər şəkil üçün) | Şəkillər təsdiqlənir |
| 7 | Hər kəs | Ana səhifə / axtarış (1 dəqiqəyə qədər gözlə) | Nümunə profillərin yerinə real fotoqraf görünür |
| 8 | Müştəri | Profildə ❤ → Saved | Seçilmiş hesabda saxlanır, başqa cihazda da görünür |
| 9 | Müştəri | Profildə sorğu göndər | "Inquiry sent…" |
| 10 | Fotoqraf | Dashboard → Inquiries | Sorğu görünür, "Mark as replied" işləyir |

Xəta çıxsa, mənə bunları göndər: hansı addımda olduğunu, ekrandakı xəta mətnini və brauzer konsolunun ekran şəklini (F12 → Console).

---

## 5. GitHub və Vercel

```bash
git remote add origin https://github.com/İSTİFADƏÇİ-ADIN/kadr.git
git push -u origin main
```

Vercel → **Import** → **Environment Variables** bölməsinə iki dəyişən əlavə et:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://iabnxjuoqrfjamcqznjj.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local` faylındakı `sb_publishable_…` dəyəri |

**Deploy** düyməsini bas. Sonra 2-ci addımdakı **Site URL**-i Vercel linki ilə əvəz et.

---

## Pulsuz plan haqqında bilməli olduqların

- **Supabase Free:** layihə 1 həftə istifadə olunmasa **dayandırılır (pause)**. Dashboard-dan "Restore" ilə yenidən açılır. Limitlər: 500 MB baza, 1 GB fayl, ayda 5 GB trafik.
- Şəkillər yükləmədən əvvəl brauzerdə 1600px WebP formatına kiçildilir (bir şəkil təxminən 200–500 KB). 1 GB-a təxminən 2000+ şəkil sığır.
- **Vercel Hobby** yalnız qeyri-kommersiya istifadəsi üçündür. Pul qazanmağa başlayanda Pro plana keçmək lazım olacaq.
