const checkboxes = document.querySelectorAll('#countpage-10, #countpage-20, #countpage-30, #countpage-50, #countpage-100');
checkboxes.forEach(el => {
  el.addEventListener('click', (evt) => {
    checkboxes.forEach(e => {
      e.checked = false;
      e.removeAttribute('checked');
    })
    evt.target.checked = true;
    evt.target.setAttribute('checked', 'checked');
  })
})

// let auth = true;
//     fetch(API_ADDRESS + '/api/config/get')
//         .then(response => response.json())
//         .then(data => {
//             if (data.auth === false) {
//                 // auth = false;
//                 const alert_wrapper = document.querySelector('.alerts');
//                 alert_wrapper.insertAdjacentHTML(
//                     "afterbegin",
//                     `<div class="alert alert-warning">
//                         <button type="button" aria-hidden="true" class="close" data-dismiss="alert" aria-label="Close">
//                             <i class="tim-icons icon-simple-remove"></i>
//                         </button>
//                         <span>
//                             <b> Bot </b> is not auth.
//                         </span>
//                     </div>
//                 `);
//                 setTimeout(function() {
//                     window.location.href = '/config';
//                   }, 5000);
//             } else {
//                 auth = true;
//             }
//         });
//
//     if (auth === false) {
//         const alert_wrapper = document.querySelector('.alerts');
//             alert_wrapper.insertAdjacentHTML(
//                 "afterbegin",
//                 `<div class="alert alert-warning">
//                     <button type="button" aria-hidden="true" class="close" data-dismiss="alert" aria-label="Close">
//                         <i class="tim-icons icon-simple-remove"></i>
//                     </button>
//                     <span>
//                         <b> Bot </b> is not auth.
//                     </span>
//                 </div>
//             `);
//     }

document.querySelector('.button.small').addEventListener('click', (btn_evt) => {
  const formData = new FormData(document.querySelector('form'));

  const requestBody = {};
  requestBody.userId = 0;
  requestBody.config = {
    transport_type: document.getElementById('at-category').value ? document.getElementById('at-category').value : null,
    transport_brand: document.getElementById('autocompleteInput-brand-0').value ? document.getElementById('autocompleteInput-brand-0').value : null,
    transport_year_from: document.getElementById('at_year-from').value ? document.getElementById('at_year-from').value : null,
    transport_year_to: document.getElementById('at_year-to').value ? document.getElementById('at_year-to').value : null,
    offer_sort_by: formData.get('sort[0].order') ? formData.get('sort[0].order') : null,
    offer_date_published_before: formData.get('top') ? formData.get('top') : null,
    offer_status: formData.get('sold') ? formData.get('sold') : null,
    offers_count_per_page: formData.get('count') ? formData.get('count') : null,
    seller_type: formData.get('sellerType') ? formData.get('sellerType') : null,
    message_to_seller: formData.get('message') ? formData.get('message') : null
  };

  fetch(API_ADDRESS + '/api/jobs/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  })
    .then(data => {
      const alert_wrapper = document.querySelector('.alerts');
      alert_wrapper.insertAdjacentHTML(
        "afterbegin",
        `<div class="alert alert-success">
                    <button type="button" aria-hidden="true" class="close" data-dismiss="alert" aria-label="Close">
                        <i class="tim-icons icon-simple-remove"></i>
                    </button>
                    <span>
                        <b> Job </b>created
                    </span>
                </div>
            `);
    })
    .catch(error => {
      const alert_wrapper = document.querySelector('.alerts');
      alert_wrapper.insertAdjacentHTML(
        "afterbegin",
        `<div class="alert alert-danger">
                    <button type="button" aria-hidden="true" class="close" data-dismiss="alert" aria-label="Close">
                        <i class="tim-icons icon-simple-remove"></i>
                    </button>
                    <span>
                        <b> Job </b> is not created, Error: ${error}
                    </span>
                </div>
            `);
    });
});

const input = document.querySelector('input#autocompleteInput-brand-0');
const list = input.parentElement.querySelector('ul');
input.addEventListener('click', () => {
  list.style.display = 'block';

  document.addEventListener('click', function (event) {
    if (!event.target.closest('input#autocompleteInput-brand-0, ul')) {
      list.style.display = 'none';
    }
  });
});

const search_elements = list.querySelectorAll('a');

input.addEventListener('input', () => {
  const searchValue = input.value.toLowerCase();
  for (let i = 0; i < search_elements.length; i++) {
    const item = search_elements[i];
    const text = item.textContent.toLowerCase();
    if (text.includes(searchValue)) {
      item.parentElement.style.display = 'block';
    } else {
      item.parentElement.style.display = 'none';
    }
  }
});

list.querySelectorAll('li').forEach((el) => {
  el.addEventListener('click', () => {
    input.value = el.querySelector('a').innerText;
    list.style.display = 'none';
  });
});

