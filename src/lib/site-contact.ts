export const siteContact = {
  generalEmail: "ilkoku@ilkoku.com",
  supportEmail: "destek@ilkoku.com",
  socialLinks: [
    {
      id: "x",
      label: "X",
      href: "https://x.com/ilkokucom",
      handle: "@ilkokucom",
    },
    {
      id: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/ilkokucom/",
      handle: "@ilkokucom",
    },
    {
      id: "youtube",
      label: "YouTube",
      href: "https://www.youtube.com/@ilkokucom",
      handle: "@ilkokucom",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/ilkoku-com-58021a428/",
      handle: "İlkOku.com",
    },
    {
      id: "facebook",
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61596595209136",
      handle: "İlkOku.com",
    },
  ],
} as const;

export const siteSocialUrls = siteContact.socialLinks.map((social) => social.href);
