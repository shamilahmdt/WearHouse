import React from "react";

const Adjustments = () => {
  return (
    <div className="p-6">
      {/* Header with button */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Stock Adjustments</h3>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          New Adjustment
        </button>
      </div>

      {/* Content box */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <p className="text-gray-600">
          Stock Adjustments interface would be implemented here...
        </p>
      </div>
    </div>
  );
};

export default Adjustments;
