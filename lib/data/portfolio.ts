import type { CategorySlug, PortfolioImage, StyleAttributes } from "@/lib/types";
import { unsplash } from "@/lib/image-loader";

/**
 * SAMPLE DATA — style metadata written by hand for the demo.
 * In Phase 3 this is produced by Gemini, then reviewed by the photographer.
 */

const attrs = (
  lighting: string,
  palette: string,
  mood: string,
  composition: string,
  setting: string,
  subject: string,
): StyleAttributes => {
  const split = (s: string) => s.split(" ").filter(Boolean);
  return {
    lighting: split(lighting),
    palette: split(palette),
    mood: split(mood),
    composition: split(composition),
    setting: split(setting),
    subject: split(subject),
  };
};

type Row = [
  id: string,
  photoId: string,
  orientation: PortfolioImage["orientation"],
  category: CategorySlug,
  alt: string,
  description: string,
  attributes: StyleAttributes,
];

const rows: Record<string, Row[]> = {
  p1: [
    ["i1-1", "1519741497674-611481863552", "landscape", "wedding", "Bride and groom holding hands outdoors", "A couple walks hand in hand in low evening sun; warm highlights and a soft, film-like grade.", attrs("golden-hour natural backlit", "warm film", "cinematic romantic", "candid wide", "outdoor", "wedding couple")],
    ["i1-2", "1511285560929-80b456fea0bc", "portrait", "wedding", "Wedding couple embracing", "Close embrace framed tightly, skin tones kept warm and creamy, background falling into shadow.", attrs("natural soft", "warm film", "romantic intimate", "close-up", "outdoor", "wedding couple")],
    ["i1-3", "1465495976277-4387d4b0b4c6", "landscape", "wedding", "Wedding ceremony detail", "Ceremony detail in soft daylight with muted, warm neutrals.", attrs("natural soft", "warm muted", "romantic calm", "close-up", "outdoor", "wedding")],
    ["i1-4", "1522673607200-164d1b6ce486", "portrait", "couple", "Couple laughing together", "Unposed laughter between two people, warm light wrapping from the side.", attrs("golden-hour natural", "warm", "romantic playful", "candid", "outdoor", "couple")],
    ["i1-5", "1516589178581-6cd7833ae3b2", "landscape", "couple", "Couple's hands intertwined", "Hands held in late light; shallow depth of field and amber tones.", attrs("golden-hour backlit", "warm film", "intimate cinematic", "close-up", "outdoor", "couple")],
    ["i1-6", "1460978812857-470ed1c77af0", "portrait", "wedding", "Bride portrait", "Bridal portrait with gentle window light and a restrained, warm palette.", attrs("soft natural", "warm muted", "editorial romantic", "posed", "indoor", "wedding portrait")],
  ],
  p2: [
    ["i2-1", "1477959858617-67f85cf4f1df", "landscape", "street", "City skyline at dusk", "City lights after dark, deep blacks and a cool cast — the city as a stage.", attrs("night low-key", "cool", "cinematic moody", "wide layered", "urban outdoor", "street landscape")],
    ["i2-2", "1449824913935-59a10b8d2000", "landscape", "street", "Busy city street from above", "Street life from above, strong lines and graphic shadows.", attrs("hard natural", "neutral muted", "raw", "wide symmetrical", "urban outdoor", "street")],
    ["i2-3", "1514565131-fce0801e5785", "portrait", "street", "Neon-lit city at night", "Night street glowing with signage; high contrast, dense frame.", attrs("night", "vibrant cool", "cinematic dramatic", "layered", "urban outdoor", "street")],
    ["i2-4", "1517457373958-b7bdd4587205", "landscape", "documentary", "Crowd at a gathering", "A crowd caught mid-moment; documentary framing without staging.", attrs("hard natural", "muted neutral", "raw", "candid wide", "urban outdoor", "event street")],
    ["i2-5", "1444723121867-7a241cacace9", "landscape", "street", "City lights at night", "Long night exposure of the city, cool blues against warm windows.", attrs("night low-key", "cool", "moody calm", "wide", "urban", "landscape street")],
    ["i2-6", "1502602898657-3e91760cbb34", "portrait", "street", "Historic street view", "Old streets in flat daylight, quiet and observational.", attrs("natural soft", "muted earthy", "calm raw", "symmetrical", "urban outdoor", "street")],
  ],
  p3: [
    ["i3-1", "1469334031218-e382a71b716b", "portrait", "editorial", "Fashion portrait of a woman outdoors", "Fashion editorial with a single figure and a lot of air around her.", attrs("natural soft", "muted neutral", "editorial calm", "minimal negative-space", "outdoor", "fashion portrait")],
    ["i3-2", "1515886657613-9f3515b0c78f", "portrait", "editorial", "Studio fashion portrait", "Clean studio frame, strong pose, controlled light, restrained palette.", attrs("studio hard", "neutral", "editorial dramatic", "minimal posed", "studio", "fashion")],
    ["i3-3", "1496440737103-cd596325d314", "portrait", "editorial", "Woman in an editorial pose", "Editorial portrait with soft light and a muted, cool palette.", attrs("soft studio", "cool muted", "editorial", "minimal posed", "studio", "fashion portrait")],
    ["i3-4", "1529626455594-4ff0802cfb7e", "portrait", "editorial", "Fashion model close-up", "Tight fashion portrait, polished skin and a monochrome backdrop.", attrs("studio soft", "neutral muted", "editorial", "close-up minimal", "studio", "fashion portrait")],
    ["i3-5", "1509631179647-0177331693ae", "portrait", "editorial", "Model in a structured outfit", "Graphic silhouette against a plain wall; the outfit is the story.", attrs("hard natural", "vibrant", "editorial playful", "minimal negative-space", "outdoor urban", "fashion")],
    ["i3-6", "1490481651871-ab68de25d43d", "landscape", "commercial", "Clothing rail in a studio", "Lookbook detail of garments on a rail, soft and neutral.", attrs("soft natural", "neutral muted", "calm editorial", "minimal", "indoor", "fashion product")],
  ],
  p4: [
    ["i4-1", "1507003211169-0a1dd7228f2d", "portrait", "portrait", "Man in a low-key portrait", "Single-light portrait, face emerging from deep shadow.", attrs("low-key hard", "neutral", "dramatic moody", "close-up", "studio", "portrait")],
    ["i4-2", "1500648767791-00dcc994a43e", "portrait", "portrait", "Smiling man outdoors", "Relaxed portrait in open shade, natural skin tones.", attrs("natural soft", "warm", "calm", "close-up", "outdoor", "portrait")],
    ["i4-3", "1506794778202-cad84cf45f1d", "portrait", "portrait", "Man with beard, studio portrait", "Studio headshot with hard side light and textured detail.", attrs("studio hard low-key", "neutral muted", "dramatic", "close-up posed", "studio", "portrait")],
    ["i4-4", "1539571696357-5a69c17a67c6", "portrait", "portrait", "Young man in a casual portrait", "Casual portrait with a muted, cool urban backdrop.", attrs("natural", "cool muted", "moody raw", "close-up", "urban outdoor", "portrait")],
    ["i4-5", "1492562080023-ab3db95bfbce", "portrait", "portrait", "Man looking away from camera", "Introspective portrait, low light and soft falloff.", attrs("low-key soft", "muted", "moody intimate", "close-up negative-space", "indoor", "portrait")],
    ["i4-6", "1519085360753-af0119f7cbe7", "portrait", "commercial", "Business portrait in a suit", "Corporate portrait for a founder, crisp and confident.", attrs("studio soft", "neutral", "editorial", "posed", "studio", "portrait")],
  ],
  p5: [
    ["i5-1", "1494790108377-be9c29b29330", "portrait", "portrait", "Smiling woman in soft light", "Bright, open-shade portrait with lifted shadows and clean skin tones.", attrs("natural soft high-key", "warm neutral", "airy", "close-up", "outdoor", "portrait")],
    ["i5-2", "1438761681033-6461ffad8d80", "portrait", "portrait", "Woman portrait outdoors", "Gentle daylight portrait with a pale, airy background.", attrs("natural high-key", "neutral muted", "airy calm", "close-up negative-space", "outdoor", "portrait")],
    ["i5-3", "1534528741775-53994a69daeb", "portrait", "portrait", "Woman portrait with natural light", "Natural-light portrait with warm skin and soft shadow.", attrs("natural soft", "warm", "intimate calm", "close-up", "outdoor", "portrait")],
    ["i5-4", "1517841905240-472988babdf9", "portrait", "portrait", "Woman in warm light", "Warm window light across the face; quiet and personal.", attrs("soft golden-hour", "warm film", "intimate", "close-up", "indoor", "portrait")],
    ["i5-5", "1524504388940-b1c1722653e1", "portrait", "lifestyle", "Woman in a light outfit", "Light, airy lifestyle portrait for a personal brand.", attrs("natural high-key", "neutral", "airy editorial", "minimal", "outdoor", "portrait lifestyle")],
    ["i5-6", "1488426862026-3ee34a7d66df", "portrait", "portrait", "Woman smiling, close portrait", "Soft-focus close portrait with a creamy, bright palette.", attrs("soft high-key", "warm muted", "airy intimate", "close-up", "indoor", "portrait")],
  ],
  p6: [
    ["i6-1", "1523275335684-37898b6baf30", "square", "commercial", "Watch on a plain background", "Product shot on seamless paper, one hard light, clean shadow.", attrs("studio hard", "neutral", "editorial calm", "minimal negative-space", "studio", "product")],
    ["i6-2", "1505740420928-5e560c06d30e", "square", "commercial", "Headphones product shot", "Catalogue image with bold background colour and crisp edges.", attrs("studio", "vibrant", "playful", "minimal", "studio", "product")],
    ["i6-3", "1542291026-7eec264c27ff", "square", "commercial", "Red sneaker on red background", "Monochromatic red set; the product is the only shape.", attrs("studio hard", "vibrant warm", "playful dramatic", "minimal negative-space", "studio", "product")],
    ["i6-4", "1526170375885-4d8ecf77b99f", "landscape", "commercial", "Vintage camera on a table", "Still life of a camera with warm, earthy tones.", attrs("soft natural", "earthy warm film", "calm", "close-up", "indoor", "product")],
    ["i6-5", "1572635196237-14b3f281503f", "square", "commercial", "Sunglasses product shot", "Summer accessory shot, bright and colourful.", attrs("studio high-key", "vibrant", "playful", "minimal", "studio", "product")],
    ["i6-6", "1491553895911-0055eca6402d", "square", "commercial", "Sneakers on a backdrop", "Footwear catalogue image, consistent light across the series.", attrs("studio", "neutral", "calm", "symmetrical minimal", "studio", "product")],
  ],
  p7: [
    ["i7-1", "1511632765486-a01980e01a18", "landscape", "lifestyle", "Friends sharing a laugh", "Friends caught mid-laugh in warm afternoon light.", attrs("natural golden-hour", "warm", "playful", "candid", "outdoor", "lifestyle event")],
    ["i7-2", "1529156069898-49953e39b3ac", "landscape", "lifestyle", "Group of friends outdoors", "A group outdoors, loose and joyful, warm colour.", attrs("golden-hour backlit", "warm vibrant", "playful", "candid wide", "outdoor", "lifestyle family")],
    ["i7-3", "1504384308090-c894fdcc538d", "landscape", "lifestyle", "People working together at a table", "Team at work around a table; natural window light, candid.", attrs("natural soft", "neutral", "raw calm", "candid", "indoor", "lifestyle")],
    ["i7-4", "1556761175-b413da4baf72", "landscape", "event", "Meeting in a bright room", "Small company event, documented without interrupting it.", attrs("natural high-key", "neutral", "raw", "candid wide", "indoor", "event lifestyle")],
    ["i7-5", "1492684223066-81342ee5ff30", "landscape", "event", "Celebration with confetti", "Celebration at night with flying confetti and warm colour.", attrs("night", "warm vibrant", "playful", "candid layered", "outdoor", "event")],
    ["i7-6", "1531746020798-e6953c6e8e04", "portrait", "family", "Woman portrait at home", "Portrait at home, warm and unhurried.", attrs("natural soft", "warm", "intimate", "close-up candid", "indoor", "portrait family")],
  ],
  p8: [
    ["i8-1", "1506905925346-21bda4d32df4", "landscape", "documentary", "Mountain range above clouds", "Mountains above a cloud sea at first light; vast and quiet.", attrs("golden-hour natural", "cool muted", "cinematic calm", "wide", "nature outdoor", "landscape")],
    ["i8-2", "1470071459604-3b5ec3a7fe05", "landscape", "documentary", "Misty hills", "Fog rolling over hills, desaturated and atmospheric.", attrs("soft natural", "muted cool", "moody cinematic", "wide layered", "nature outdoor", "landscape")],
    ["i8-3", "1441974231531-c6227db76b6e", "landscape", "documentary", "Sunlight through forest", "Sunbeams through trees, warm green and amber.", attrs("backlit natural", "earthy warm", "calm cinematic", "wide", "nature outdoor", "landscape")],
    ["i8-4", "1501785888041-af3ef285b470", "landscape", "documentary", "Lake and mountains", "Still lake reflecting mountains; symmetrical and serene.", attrs("natural soft", "cool", "calm", "wide symmetrical", "nature outdoor", "landscape")],
    ["i8-5", "1500530855697-b586d89ba3ee", "landscape", "couple", "Road through a valley", "Open road at golden hour — the backdrop for an adventure couple shoot.", attrs("golden-hour", "warm earthy", "cinematic", "wide", "nature outdoor", "landscape couple")],
    ["i8-6", "1531123897727-8f129e1688ce", "portrait", "couple", "Portrait in golden light", "Outdoor portrait in low sun, wide aperture and warm grade.", attrs("golden-hour backlit", "warm film", "cinematic intimate", "close-up", "outdoor", "portrait couple")],
  ],
};

export const PORTFOLIO: PortfolioImage[] = Object.entries(rows).flatMap(
  ([photographerId, list]) =>
    list.map(([id, photoId, orientation, category, alt, description, attributes]) => ({
      id,
      photographerId,
      src: unsplash(photoId),
      alt,
      orientation,
      category,
      description,
      attributes,
      metadataStatus: "approved" as const,
    })),
);

export const imagesFor = (photographerId: string) =>
  PORTFOLIO.filter((i) => i.photographerId === photographerId);

export const getImage = (id: string) => PORTFOLIO.find((i) => i.id === id);
