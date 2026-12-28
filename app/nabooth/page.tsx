import type { Metadata } from "next";
import { Camera, LayoutTemplate, MonitorSmartphone, Printer, Share2, Smartphone } from "lucide-react";
import { ProductPage, type Product } from "@/components/ProductPage";
import { nabooth } from "@/lib/products";

const title = "Nabooth — a photobooth on your tablet";
const description =
  "A digital photobooth for events that runs in the browser of a tablet: templates, a countdown, photo strips, a phone as the camera, sharing and printing. Free to start.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: nabooth.page },
  openGraph: { title, description, url: nabooth.page, images: ["/nabooth-1.png"], type: "website" },
  twitter: { card: "summary_large_image" },
};

const product: Product = {
  links: nabooth,
  app: "nabooth",
  headline: (
    <>
      A pro photobooth <span className="text-brand italic">on your tablet</span>.
    </>
  ),
  intro:
    "Guests pick a template, smile at the countdown and take their strip with them. The booth runs in the browser of a tablet, and a phone can be its camera. Made for weddings, brands and anyone who runs a booth at events.",
  button: "Open Nabooth",
  file: "nabooth.id · works in the browser today · sign in with Google",
  soon: "The Nabooth app: on Google Play for tablets, and on the App Store for iPad.",
  facts: [
    { label: "Price", value: "Free to start, Pro for more" },
    { label: "Runs on", value: "iPad or tablet, in the browser" },
    { label: "Camera", value: "The tablet’s own, or a phone" },
    { label: "Built with", value: "Next.js, Go, LiveKit" },
    { label: "Languages", value: "English, Indonesian" },
  ],
  live: "Drawn for this page, with two made-up guests. It is not the booth itself: your camera stays off, and nothing is saved, sent or printed.",
  features: [
    { icon: Camera, label: "A whole session", desc: "Welcome screen, countdown, photos, strip. Guests can go through it by themselves, and the photos stay in a gallery on the device." },
    { icon: LayoutTemplate, label: "Templates", desc: "Ready-made frames to pick from. With Pro you get the premium ones and can upload and edit your own for each client." },
    { icon: Smartphone, label: "Phone as camera", desc: "Scan a QR code and a phone streams to the booth, for when the camera of the tablet is not enough." },
    { icon: Share2, label: "Sharing", desc: "Guests can download the strip. With Pro they get their photos and a GIF by QR code, WhatsApp or email." },
    { icon: Printer, label: "Printing", desc: "With Pro, strips also go to paper: open Print Agent in the browser of the PC that has the printer." },
    { icon: MonitorSmartphone, label: "Installs like an app", desc: "Add it to the home screen and it opens full screen. It still opens on a shaky connection, and uploads go on once you are back online." },
  ],
  scenes: [
    { src: "/products/nabooth-booth.webp", width: 1233, height: 860, alt: "The booth on a tablet with four photos taken and a phone beside it as the camera", title: "Smile, four times.", body: "The booth counts down, takes the photo and fills the strip while everyone watches. The phone beside it can be the camera, on a tripod where the light is best." },
    { src: "/products/nabooth-edit.webp", width: 1233, height: 860, alt: "The finished strip beside filters and stickers", title: "Make the strip yours.", body: "A filter, a few stickers, and it is ready to share. All of it happens on the tablet, right after the last photo." },
    { src: "/products/nabooth-print.webp", width: 1195, height: 880, alt: "A strip going from the tablet to Print Agent on a laptop and out of a small printer", title: "From the tablet to paper.", body: "Strips line up in Print Agent on the PC beside the printer. To print them by hand there is nothing to install on it, a browser is enough." },
    { src: "/products/nabooth-pair.webp", width: 1486, height: 808, alt: "The page that turns a phone into the camera of the booth", title: "A better camera, already in your pocket.", body: "Open the phone camera page and scan the code that the booth shows. If the signal drops, the phone connects again by itself." },
  ],
  start: "Get started",
  install: [
    { title: "Open nabooth.id on your tablet", body: "Press “Start Photobooth” and sign in with Google. New accounts start on Free, with no card." },
    { title: "Put it on the home screen", body: "Press “Install app” and the booth opens full screen, like any other app." },
    { title: "Pick a template and let guests in", body: "Pair a phone first if you want a better camera, then start the session." },
  ],
  notes: [
    { title: "Is there an app?", body: "Soon, on Google Play for tablets and on the App Store for iPad. Until then the booth runs in the browser, and you can put it on the home screen." },
    { title: "What Free gives you", body: "The booth, guest sessions, the basic templates, and downloading the strip. The site calls it enough to run small events." },
    { title: "What Pro adds", body: "Premium templates, your own frames and welcome screen, sharing by QR code, WhatsApp and email, and printing. What it costs now is on the site." },
    { title: "Paying for Pro", body: "By the week, the month or the year, through Tripay. It switches on by itself once the payment has gone through." },
  ],
};

export default function Page() {
  return <ProductPage product={product} />;
}
