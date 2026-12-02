import { useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";

const site = "https://cmdk-rnbase.vrcode.io";
const title = "cmdk-rnbase | Command menus for React Native and React DOM";
const description =
  "Build composable command menus for React Native and React DOM with RNBase UI. Try the live playground and install from npm.";

export default function Html({ children }: { children: ReactNode }) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#121612" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={site + "/"} />
        <link rel="apple-touch-icon" href="/icon.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={site + "/"} />
        <meta property="og:image" content={site + "/social.png"} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="cmdk-rnbase. Command menus for React Native and React DOM." />
        <meta name="twitter:card" content="summary_large_image" />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
