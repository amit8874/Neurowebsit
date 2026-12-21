const enquiryEmail = 'dewanshmishra@gmail.com';

export const researchConsultingContent = `
  <nav class="service-page__crumb" aria-label="Breadcrumb">
    <a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">Research &amp; Consulting</span>
  </nav>
  <article>
    <header class="service-page__hero">
      <p>Dr. Dewansh Mishra · MBBS, MD, DM</p>
      <h1>Neuroimaging &amp; Neurovascular Research Consulting</h1>
      <p class="service-page__intro">Specialist clinical expertise for medical technology companies, healthcare AI developers and clinical research organisations.</p>
      <div class="service-page__actions">
        <a class="service-page__button" href="#research-enquiry">Discuss a collaboration</a>
        <a href="#selected-publications">Selected publications</a>
      </div>
    </header>

    <div class="service-page__details">
      <section class="service-page__detail">
        <h2>Medical AI evaluation and validation</h2>
        <p>Specialist input on neuroimaging model evaluation, diagnostic accuracy, clinically relevant failure modes and stroke imaging workflows.</p>
      </section>
      <section class="service-page__detail">
        <h2>Neurovascular device advisory</h2>
        <p>Clinical perspectives on device usability, procedural workflows and study design for neurovascular technology.</p>
      </section>
      <section class="service-page__detail">
        <h2>Clinical imaging research</h2>
        <p>Independent imaging review and advice on imaging protocols and endpoints for neurological and cerebrovascular studies.</p>
      </section>
      <section class="service-page__detail">
        <h2>Scientific and research consulting</h2>
        <p>Expert interviews and project-based collaborations involving quantitative cerebral perfusion, arterial spin labelling and cerebrovascular imaging.</p>
      </section>
    </div>

    <section class="service-page__detail" id="selected-publications">
      <h2>Clinical and academic background</h2>
      <p>Dr. Mishra is a practising interventional neuroradiologist with a DM in Neuroimaging and Interventional Neuroradiology from SCTIMST and an MD in Radiodiagnosis.</p>
      <h2>Selected publications</h2>
      <ul>
        <li><a href="https://pubmed.ncbi.nlm.nih.gov/40426295/">ASL perfusion and cognitive outcomes after embolisation for dural arteriovenous fistula</a></li>
        <li><a href="https://pubmed.ncbi.nlm.nih.gov/38581636/">Non-contrast MRA for evaluation of direct carotid cavernous fistulas</a></li>
        <li><a href="https://pubmed.ncbi.nlm.nih.gov/38549883/">Central nonenhancement sign in carotid body tumours on CT angiography</a></li>
      </ul>
      <p><a href="https://www.linkedin.com/in/drdewanshmishra/">Dr. Mishra on LinkedIn</a></p>
    </section>

    <section class="service-page__detail research-enquiry" id="research-enquiry">
      <h2>Research collaboration enquiry</h2>
      <p>Available for remote, project-based collaborations and scientific advisory engagements. Share a brief project outline and your timeline. Please omit patient information.</p>
      <form id="research-enquiry-form">
        <label>Name <input name="name" autocomplete="name" required maxlength="120"></label>
        <label>Work email <input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label>Organisation <input name="organisation" autocomplete="organization" required maxlength="160"></label>
        <label>Project outline <textarea name="project" rows="5" required maxlength="1200"></textarea></label>
        <button type="submit" class="service-page__button">Open email draft</button>
      </form>
      <p>You can send the draft from your email app or write directly to <a href="mailto:${enquiryEmail}">${enquiryEmail}</a>.</p>
    </section>
  </article>
  <script>
    const enquiryForm = document.getElementById('research-enquiry-form');
    enquiryForm.addEventListener('submit', event => {
      event.preventDefault();
      const fields = new FormData(enquiryForm);
      const body = [
        'Name: ' + fields.get('name'),
        'Work email: ' + fields.get('email'),
        'Organisation: ' + fields.get('organisation'),
        '',
        fields.get('project'),
      ].join('\\r\\n');
      window.gtag?.('event', 'research_enquiry_draft_open');
      window.location.href = 'mailto:${enquiryEmail}?subject=Research%20collaboration%20enquiry&body=' + encodeURIComponent(body);
    });
  </script>`;
