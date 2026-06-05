import api from './axios.js';

// GET /api/reports/export/csv -> triggers a browser download of the CSV blob.
// Returns true once the download has been initiated.
export async function exportCsv(params = {}) {
  const response = await api.get('/reports/export/csv', {
    params,
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'streamguard-report.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.URL.revokeObjectURL(url);

  return true;
}

export default { exportCsv };
