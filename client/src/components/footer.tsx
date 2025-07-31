import nkfLogo from '@assets/image_1753966050927.png';

export default function Footer() {
  const quickLinks = [
    { label: 'Events', href: '#events' },
    { label: 'Athletes', href: '#athletes' },
    { label: 'Governance', href: '#governance' },
    { label: 'Contact', href: '#contact' },
    { label: 'News', href: '#' }
  ];

  const resources = [
    { label: 'Rules & Regulations', href: '#' },
    { label: 'Forms & Documents', href: '#' },
    { label: 'Training Materials', href: '#' },
    { label: 'Calendar', href: '#' },
    { label: 'Rankings', href: '#' }
  ];

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Federation Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-4 mb-4">
              <div className="relative">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg ring-4 ring-blue-400/30 border-2 border-blue-600">
                  <img 
                    src={nkfLogo} 
                    alt="NKF Logo" 
                    className="w-14 h-9 object-contain"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 rounded-full border-2 border-gray-900 shadow-sm"></div>
              </div>
              <div>
                <h3 className="text-xl font-bold">Namibia Karate Federation</h3>
                <p className="text-gray-400 text-sm">Excellence in Martial Arts</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              The official governing body for karate in Namibia, promoting excellence through strong governance, athlete development, and transparent operations.
            </p>
            <p className="text-gray-400 text-sm">
              Affiliated with World Karate Federation (WKF) and Commonwealth Karate Federation (CKF)
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-gray-300 hover:text-white transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Resources */}
          <div>
            <h4 className="text-lg font-bold mb-4">Resources</h4>
            <ul className="space-y-2">
              {resources.map((resource, index) => (
                <li key={index}>
                  <a href={resource.href} className="text-gray-300 hover:text-white transition-colors">
                    {resource.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">&copy; 2024 Namibia Karate Federation. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
