const host = window.location.hostname;
const ipInAddress = /^\d+(?:\.\d+){3}$/.test(host) || host.startsWith('[');
const address =
  window.VEILEDNING_VM_IP || (ipInAddress && host !== '127.0.0.1' && host !== '[::1]' ? host : '');
if (address) document.getElementById('vm-ip').textContent = address;
