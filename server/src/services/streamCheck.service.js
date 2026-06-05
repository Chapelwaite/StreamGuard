import axios from 'axios';

/**
 * Perform a single HLS/HTTP stream check.
 *
 * @param {Object} params
 * @param {string} params.streamUrl           - The stream URL to probe.
 * @param {number} params.timeoutSeconds       - Request timeout in seconds.
 * @param {number} params.degradedThresholdMs  - Response time (ms) above which a stream is DEGRADED.
 * @returns {Promise<{
 *   status: 'ONLINE'|'OFFLINE'|'DEGRADED',
 *   responseTimeMs: number|null,
 *   httpStatus: number|null,
 *   playlistValid: boolean,
 *   errorMessage: string|null,
 *   incidentType: 'OFFLINE'|'DEGRADED'|'TIMEOUT'|'INVALID_PLAYLIST'|'HTTP_ERROR'|null
 * }>}
 */
export async function checkStream({ streamUrl, timeoutSeconds, degradedThresholdMs }) {
  const timeoutMs = Number(timeoutSeconds) * 1000;
  const start = Date.now();
  let response;

  try {
    response = await axios.get(streamUrl, {
      timeout: timeoutMs,
      responseType: 'text',
      maxRedirects: 5,
      validateStatus: () => true,
      headers: { 'User-Agent': 'StreamGuard/1.0' },
    });
  } catch (err) {
    const isTimeout =
      err.code === 'ECONNABORTED' ||
      err.code === 'ERR_CANCELED' ||
      err.name === 'CanceledError' ||
      /timeout/i.test(err.message || '');

    if (isTimeout) {
      return {
        status: 'OFFLINE',
        responseTimeMs: null,
        httpStatus: null,
        playlistValid: false,
        errorMessage: 'Request timed out',
        incidentType: 'TIMEOUT',
      };
    }

    return {
      status: 'OFFLINE',
      responseTimeMs: null,
      httpStatus: null,
      playlistValid: false,
      errorMessage: err.message,
      incidentType: 'OFFLINE',
    };
  }

  const responseTimeMs = Date.now() - start;
  const httpStatus = response.status;

  if (httpStatus >= 400) {
    return {
      status: 'OFFLINE',
      responseTimeMs,
      httpStatus,
      playlistValid: false,
      errorMessage: 'HTTP ' + httpStatus,
      incidentType: 'HTTP_ERROR',
    };
  }

  const body = typeof response.data === 'string' ? response.data : String(response.data ?? '');

  const playlistValid =
    body.includes('#EXTM3U') ||
    body.includes('#EXTINF') ||
    body.includes('#EXT-X-STREAM-INF') ||
    body.includes('.m3u8') ||
    body.includes('.ts');

  if (!playlistValid) {
    return {
      status: 'OFFLINE',
      responseTimeMs,
      httpStatus,
      playlistValid: false,
      errorMessage: 'Invalid HLS playlist (missing #EXTM3U)',
      incidentType: 'INVALID_PLAYLIST',
    };
  }

  if (responseTimeMs > Number(degradedThresholdMs)) {
    return {
      status: 'DEGRADED',
      responseTimeMs,
      httpStatus,
      playlistValid: true,
      errorMessage: 'Slow response (' + responseTimeMs + 'ms)',
      incidentType: 'DEGRADED',
    };
  }

  return {
    status: 'ONLINE',
    responseTimeMs,
    httpStatus,
    playlistValid: true,
    errorMessage: null,
    incidentType: null,
  };
}
