// Color palette demonstration for blue-complementary backgrounds

export default function ColorDemo() {
  const colorOptions = [
    {
      name: "Warm Cream/Gold",
      background: "bg-gradient-to-br from-amber-50 to-orange-50",
      description: "Reflects Namibian flag colors, creates warmth",
      textColor: "text-gray-800",
      accentColor: "text-amber-600"
    },
    {
      name: "Soft Green",
      background: "bg-gradient-to-br from-green-50 to-teal-50", 
      description: "Natural, calming combination with blue",
      textColor: "text-gray-800",
      accentColor: "text-green-600"
    },
    {
      name: "Light Purple/Lavender",
      background: "bg-gradient-to-br from-purple-50 to-violet-50",
      description: "Sophisticated monochromatic scheme",
      textColor: "text-gray-800", 
      accentColor: "text-purple-600"
    },
    {
      name: "Cool Gray",
      background: "bg-gradient-to-br from-slate-50 to-gray-100",
      description: "Modern, professional appearance",
      textColor: "text-gray-800",
      accentColor: "text-slate-600"
    },
    {
      name: "Warm Rose",
      background: "bg-gradient-to-br from-rose-50 to-pink-50",
      description: "Soft contrast that highlights blue sections",
      textColor: "text-gray-800",
      accentColor: "text-rose-600"
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Color Options to Complement Blue Sections
      </h2>
      
      {colorOptions.map((option, index) => (
        <div key={index} className={`${option.background} p-6 rounded-lg border`}>
          <h3 className={`text-xl font-semibold ${option.textColor} mb-2`}>
            {option.name}
          </h3>
          <p className={`${option.textColor} mb-4`}>
            {option.description}
          </p>
          <div className={`text-3xl font-bold ${option.accentColor} mb-2`}>
            500+
          </div>
          <div className={`${option.textColor}`}>Sample Statistic</div>
        </div>
      ))}
    </div>
  );
}