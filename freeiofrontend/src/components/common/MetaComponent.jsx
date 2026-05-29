import { Helmet, HelmetProvider } from "react-helmet-async";
import PropTypes from "prop-types";

export default function MetaComponent({ meta }) {
  const schemaJson = meta?.schemaJson
    ? typeof meta.schemaJson === "string"
      ? meta.schemaJson
      : JSON.stringify(meta.schemaJson)
    : null;

  return (
    <HelmetProvider>
      <Helmet>
        <title>{meta?.title}</title>
        {meta?.description ? <meta name="description" content={meta.description} /> : null}
        {meta?.canonical ? <link rel="canonical" href={meta.canonical} /> : null}
        {meta?.title ? <meta property="og:title" content={meta.title} /> : null}
        {meta?.description ? <meta property="og:description" content={meta.description} /> : null}
        {meta?.canonical ? <meta property="og:url" content={meta.canonical} /> : null}
        {schemaJson ? <script type="application/ld+json">{schemaJson}</script> : null}
      </Helmet>
    </HelmetProvider>
  );
}

MetaComponent.propTypes = {
  meta: PropTypes.shape({
    schemaJson: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    title: PropTypes.string,
    description: PropTypes.string,
    canonical: PropTypes.string,
  }),
};
