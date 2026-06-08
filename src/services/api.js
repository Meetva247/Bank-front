const BASE_URL = 'http://localhost:8000';

export const api = {
  /**
   * Upload a PDF file and parse it into structured transactions.
   * Returns { session_id, headers, transactions, summary }
   */
  async uploadStatement(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            reject(new Error('Invalid response from server'));
          }
        } else {
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err.detail || `Server error: ${xhr.status}`));
          } catch {
            reject(new Error(`Server error: ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => reject(new Error('Network error — is the backend running?'));
      xhr.ontimeout = () => reject(new Error('Request timed out'));

      xhr.open('POST', `${BASE_URL}/api/upload`);
      xhr.timeout = 120000; // 2 min timeout for large PDFs
      xhr.send(formData);
    });
  },

  /**
   * Download the Excel file for a given session.
   */
  getDownloadUrl(sessionId) {
    return `${BASE_URL}/api/download/${sessionId}`;
  },

  /**
   * Health check to verify backend is alive.
   */
  async healthCheck() {
    const res = await fetch(`${BASE_URL}/api/health`);
    return res.json();
  },
};
