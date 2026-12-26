"use client";

import { useState } from "react";

type AvatarProps = { className?: string; name: string; url: string | null; letters?: string };

/** Üyenin profil fotoğrafı; bağlantı vermediyse ya da bağlantı açılmıyorsa adının ilk harfi. */
export function Avatar({ className, name, url, letters = name.charAt(0).toLocaleUpperCase("tr") }: AvatarProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  // Sayfa açılmadan önce yüklenemeyen fotoğraf hata olayını kaçırır; bu yüzden yerleşince de bakılır.
  const check = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setBrokenUrl(url);
  };

  return (
    <span className={className} aria-hidden="true">
      {url && url !== brokenUrl ? (
        // Fotoğraf üyenin verdiği adresten gelir; o siteye hangi sayfada olduğu söylenmez.
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={check} src={url} alt="" referrerPolicy="no-referrer" onError={() => setBrokenUrl(url)} />
      ) : (
        letters
      )}
    </span>
  );
}
