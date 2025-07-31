import { Download, Eye, FileText, DollarSign, Clipboard, Info } from 'lucide-react';
import { ExecutiveMember, Region } from '@shared/types';

export default function GovernanceSection() {
  const executiveCommittee: ExecutiveMember[] = [
    {
      id: '1',
      name: 'John Smith',
      position: 'President',
      term: '2022-2026',
      initials: 'JS'
    },
    {
      id: '2',
      name: 'Maria Kamati',
      position: 'Vice President',
      term: '2022-2026',
      initials: 'MK'
    },
    {
      id: '3',
      name: 'Peter Hamunyela',
      position: 'Secretary General',
      term: '2022-2026',
      initials: 'PH'
    },
    {
      id: '4',
      name: 'Sarah Nangolo',
      position: 'Treasurer',
      term: '2022-2026',
      initials: 'SN'
    }
  ];

  const regions: Region[] = [
    { id: '1', name: 'Khomas Region', clubs: '15 Affiliated Clubs', athletes: '120 Registered Athletes' },
    { id: '2', name: 'Erongo Region', clubs: '8 Affiliated Clubs', athletes: '65 Registered Athletes' },
    { id: '3', name: 'Oshana Region', clubs: '12 Affiliated Clubs', athletes: '85 Registered Athletes' },
    { id: '4', name: 'Otjozondjupa Region', clubs: '6 Affiliated Clubs', athletes: '45 Registered Athletes' },
    { id: '5', name: 'Hardap Region', clubs: '4 Affiliated Clubs', athletes: '30 Registered Athletes' },
    { id: '6', name: 'Other Regions', clubs: '25 Affiliated Clubs', athletes: '155 Registered Athletes' }
  ];

  const documents = [
    {
      title: 'Constitution & Bylaws',
      icon: FileText,
      action: 'Download'
    },
    {
      title: 'Financial Reports 2024',
      icon: DollarSign,
      action: 'Download'
    },
    {
      title: 'Meeting Minutes',
      icon: Clipboard,
      action: 'View Archive'
    },
    {
      title: 'Policies & Procedures',
      icon: Info,
      action: 'View'
    }
  ];

  const handleDocumentAction = (title: string) => {
    // TODO: Implement document download/view logic
    console.log('Document action for:', title);
  };

  return (
    <section id="governance" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Federation Governance</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Transparent leadership and democratic governance ensuring integrity and accountability in Namibian karate
          </p>
        </div>

        {/* Leadership Structure */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Executive Committee */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Executive Committee</h3>
            
            <div className="space-y-4">
              {executiveCommittee.map((member) => (
                <div key={member.id} className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">{member.initials}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{member.name}</h4>
                    <p className="text-sm text-gray-600">{member.position}</p>
                    <p className="text-xs text-gray-500">Term: {member.term}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Governance Documents */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Governance Documents</h3>
            <div className="space-y-4">
              {documents.map((doc, index) => {
                const IconComponent = doc.icon;
                return (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <IconComponent className="w-6 h-6 text-blue-600" />
                      <span className="font-medium text-gray-900">{doc.title}</span>
                    </div>
                    <button 
                      onClick={() => handleDocumentAction(doc.title)}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {doc.action}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Regional Structure */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Regional Structure</h3>
          <p className="text-gray-600 mb-8">
            The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regions.map((region) => (
              <div key={region.id} className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-2">{region.name}</h4>
                <p className="text-sm text-gray-600 mb-2">{region.clubs}</p>
                <p className="text-sm text-gray-600">{region.athletes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
