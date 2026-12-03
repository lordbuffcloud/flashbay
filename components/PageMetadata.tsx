/* ⬡ CK42X · ck42x.com
 * PageMetadata: canonical titles and previews for web routes.
 * gold on black. sting once.
 */
import Head from "expo-router/head";
import { Platform } from "react-native";

interface PageMetadataProps {
  path: `/${string}`;
  title: string;
  description: string;
}

/** Publishes canonical metadata on web without changing native screen titles. */
export function PageMetadata({ path, title, description }: PageMetadataProps) {
  if (Platform.OS !== "web") return null;

  const fullTitle = `${title} | FlashBay`;
  const url = `https://flashbay.ck42x.com${path}`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="FlashBay" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
    </Head>
  );
}
