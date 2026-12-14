export interface Tool {
  slug: string;
  title: string;
  description: string;
}

export const tools: Tool[] = [
  {
    slug: "ocr",
    title: "OCR Text Extractor",
    description: "Extract text from images",
  },
  { slug: "qr", title: "QR Tools", description: "Generate and read QR codes" },
  {
    slug: "text-tools",
    title: "Text & Data Tools",
    description: "JSON, CSV, diff, regex, hashes and more",
  },
  {
    slug: "datetime",
    title: "Date & Time Converter",
    description: "Unix timestamps and timezones",
  },
  {
    slug: "markdown",
    title: "Markdown Preview",
    description: "Live markdown editor and preview",
  },
  {
    slug: "convert",
    title: "Converter",
    description: "Unit and format converters",
  },
];

export const toolHref = (t: Tool) => `${t.slug}.html`;
