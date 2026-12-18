import React from 'react';

const Table = ({
  headers = [],
  data = [],
  renderRow,
  renderMobileCard,
  className = '',
  emptyMessage = 'No records available',
}) => {
  return (
    <div className={className}>
      {renderMobileCard && (
        <div className="md:hidden space-y-3">
          {data.length > 0 ? (
            data.map((item, index) => (
              <div
                key={item._id || index}
                className="bg-white border border-slate-200 rounded-lg p-4 shadow-card"
              >
                {renderMobileCard(item, index)}
              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg px-4 py-8 text-center text-sm text-slate-500">
              {emptyMessage}
            </div>
          )}
        </div>
      )}

      <div
        className={`${
          renderMobileCard ? 'hidden md:block' : 'block'
        } w-full overflow-x-auto rounded-lg border border-slate-200 bg-white`}
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {headers.map((header, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className="px-3 py-2.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.length > 0 ? (
              data.map((item, index) => renderRow(item, index))
            ) : (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
