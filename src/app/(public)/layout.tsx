import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicSiteSnapshot } from "@/lib/cms/queries";
import { buildSearchIndex } from "@/lib/search";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const snapshot = await getPublicSiteSnapshot();
  const searchData = buildSearchIndex(snapshot);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-brand-maroon focus:text-text-inverse focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <SiteHeader campusInfo={snapshot.campusProfile} searchData={searchData} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter campusInfo={snapshot.campusProfile} />
    </>
  );
}
