/**
 * Parse the query portion of a URL string, and return a parameter object for the
 * parsed key/value pairs.
 *
 * Multiple parameters of the same name will be stored as an array on the returned object.
 *
 * The query is decoded as a form-encoded (`application/x-www-form-urlencoded`) query,
 * the same way `URLSearchParams` and the SolarNetwork servlet container do: `+` is decoded
 * as a space, everything after the first `=` is the value (so values can contain `=`),
 * and a name without any `=` is given an empty value. Parameters with an empty name are
 * ignored.
 *
 * @param search - the query portion of the URL, which may optionally include the leading `?` character
 * @param multiValueKeys - if provided, a set of keys for which to always treat
 *                                       as a multi-value array, even if there is only one value
 * @return the parsed query parameters, as a parameter object
 */
function urlQueryParse(search, multiValueKeys) {
    const params = {};
    if (!search) {
        return params;
    }
    // URLSearchParams removes any leading ? character
    for (const [k, v] of new URLSearchParams(search)) {
        if (!k) {
            continue;
        }
        if (Object.prototype.hasOwnProperty.call(params, k)) {
            let vals = params[k];
            if (!Array.isArray(vals)) {
                vals = [vals]; // turn into array
                params[k] = vals;
            }
            vals.push(v);
        }
        else if (multiValueKeys && multiValueKeys.has(k)) {
            params[k] = [v];
        }
        else {
            params[k] = v;
        }
    }
    return params;
}
/**
 * Encode the properties of an object as a URL query string.
 *
 * If an object property has an array value, multiple URL parameters will be encoded for that property.
 *
 * The optional `encoderFn` argument is a function that accepts a string value
 * and should return a URI-safe string for that value.
 *
 * @param parameters - an object to encode as URL parameters
 * @param encoderFn - an optional function to encode each URI component with;
 *     if not provided the built-in `encodeURIComponent()` function will be used
 * @return the encoded query parameters
 */
function urlQueryEncode(parameters, encoderFn) {
    let result = "";
    const encoder = encoderFn || encodeURIComponent;
    function handleValue(k, v) {
        if (result.length) {
            result += "&";
        }
        result += encoder(k) + "=" + encoder(v);
    }
    if (parameters) {
        for (const prop in parameters) {
            if (Object.prototype.hasOwnProperty.call(parameters, prop)) {
                const val = parameters[prop];
                if (Array.isArray(val)) {
                    for (let i = 0, len = val.length; i < len; i++) {
                        handleValue(prop, val[i]);
                    }
                }
                else {
                    handleValue(prop, val);
                }
            }
        }
    }
    return result;
}
export { urlQueryParse, urlQueryEncode };
//# sourceMappingURL=urls.js.map