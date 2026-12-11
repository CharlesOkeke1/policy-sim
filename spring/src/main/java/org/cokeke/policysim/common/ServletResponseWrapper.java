package org.cokeke.policysim.common;

import org.springframework.web.util.ContentCachingResponseWrapper;
import jakarta.servlet.http.HttpServletResponse;

public class ServletResponseWrapper extends ContentCachingResponseWrapper {
    public ServletResponseWrapper(HttpServletResponse res) { super(res); }
}
