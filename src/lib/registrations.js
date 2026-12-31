// WEFIK's government registrations. Only the registration number is public;
// nothing else from the certificate (address, contacts, dates) goes on the site.
export const UDYAM = {
  number: "UDYAM-WB-14-0097802",
  label: "Registered MSME",
  // The MSME wordmark only. The State Emblem of India is never used: the
  // State Emblem of India (Prohibition of Improper Use) Act, 2005 forbids it.
  logo: "/brand/registrations/msme.svg",
  verifyUrl: "https://udyamregistration.gov.in/Udyam_Verify.aspx",
};

// Startup India (DPIIT). Only the public portal is linked; no certificate
// details are published.
export const STARTUP_INDIA = {
  name: "Startup India",
  label: "Registered with Startup India",
  logo: "/brand/registrations/startup-india.png",
  logoSize: [292, 64],
  url: "https://www.startupindia.gov.in/",
};
