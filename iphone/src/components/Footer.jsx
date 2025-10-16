import React from 'react';

// An array to hold the footer links, making them easier to manage.
const footerLinks = [
  'Privacy Policy',
  'Terms of Use',
  'Sales Policy',
  'Legal',
  'Site Map',
];

const Footer = () => {
  const currentYear = new Date().getFullYear(); // Gets the current year dynamically.

  return (
    <footer className="w-full py-8 sm:px-10 px-5 text-sm text-gray-400">
      <div className="screen-max-width mx-auto">
        <div className="mb-5">
          <p>
            More ways to shop:{' '}
            <a href="#" className="text-blue-500 hover:underline">
              Find an Apple Store
            </a>{' '}
            or{' '}
            <a href="#" className="text-blue-500 hover:underline">
              other retailer
            </a>{' '}
            near you.
          </p>
          <p>
            Or call{' '}
            <a href="tel:000800-040-1966" className="text-blue-500 hover:underline">
              000800-040-1966
            </a>
          </p>
        </div>

        <div className="border-t border-gray-700 my-5" />

        <div className="flex flex-col sm:flex-row justify-between items-center">
          <p className="mb-4 sm:mb-0">
            Copyright © {currentYear} Apple Inc. All rights reserved.
          </p>
          
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {footerLinks.map((link, i) => (
              <React.Fragment key={link}>
                <a href="#" className="hover:text-white transition-colors">
                  {link}
                </a>
                {i < footerLinks.length - 1 && (
                  <span className="hidden sm:inline text-gray-600">|</span>
                )}
              </React.Fragment>
            ))}
          </div>

        </div>
          <div className="border-t border-gray-700 my-5" />
          <div className="text-center sm:text-right mt-4">
              <p>India</p>
          </div>
      </div>
    </footer>
  );
};

export default Footer;

