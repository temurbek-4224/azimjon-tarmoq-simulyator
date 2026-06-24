const ipv4Pattern =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/

export function isValidIpv4(value) {
  return typeof value === 'string' && ipv4Pattern.test(value.trim())
}

export function isValidIPv4(ip) {
  return isValidIpv4(ip)
}

export function ipToNumber(ip) {
  if (!isValidIPv4(ip)) {
    return null
  }

  return ip
    .trim()
    .split('.')
    .reduce((total, octet) => (total << 8) + Number(octet), 0) >>> 0
}

function numberToIp(value) {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.')
}

export function isSubnetMaskValid(mask) {
  const maskNumber = ipToNumber(mask)

  if (maskNumber === null) {
    return false
  }

  const inverted = (~maskNumber) >>> 0

  return ((inverted + 1) & inverted) === 0
}

export function getNetworkAddress(ip, subnetMask) {
  const ipNumber = ipToNumber(ip)
  const maskNumber = ipToNumber(subnetMask)

  if (ipNumber === null || maskNumber === null || !isSubnetMaskValid(subnetMask)) {
    return ''
  }

  return numberToIp((ipNumber & maskNumber) >>> 0)
}

export function areInSameSubnet(ip1, mask1, ip2, mask2) {
  if (
    !isValidIPv4(ip1) ||
    !isValidIPv4(ip2) ||
    !isSubnetMaskValid(mask1) ||
    !isSubnetMaskValid(mask2)
  ) {
    return false
  }

  return (
    getNetworkAddress(ip1, mask1) === getNetworkAddress(ip2, mask1) &&
    getNetworkAddress(ip1, mask2) === getNetworkAddress(ip2, mask2)
  )
}

export function validateOptionalIpv4(value, message) {
  if (!value.trim()) {
    return ''
  }

  return isValidIpv4(value) ? '' : message
}
