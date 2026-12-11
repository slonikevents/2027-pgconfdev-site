<script>
  import { Building2, MapPin } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import { Mastodon } from "$lib/icon";
  import { getContext } from "$lib/layout";
  import Link from "$lib/Link";
  import Avatar from "./Avatar";

  const { BreadcrumbNav, SectionNav } = getContext();
</script>

<svelte:head>
  <title>Team — PGConf.dev 2027</title>
  <meta
    name="description"
    content="The volunteers who organize PGConf.dev — the organizing committee behind the 2027 conference, and how to reach them."
  />
</svelte:head>

<BreadcrumbNav>
  <li>Team</li>
</BreadcrumbNav>

<SectionNav class="( main)" />

<section class="main)">
  <h1>The Organizing Committee.</h1>

  <p class="lede mute text">
    No paid staff. These volunteers handle the program, logistics, and
    sponsorship between them.
  </p>

  <div class="grid-3:4@-30 grid+12@30-">
    <Avatar name="Andrey Borodin">
      <hgroup class="h5">
        <p>Content</p>
        <h2>Andrey Borodin</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Yandex Cloud
        </li>
        <li class="iconic">
          <MapPin /> Yekaterinburg, RU
        </li>
      </ul>
    </Avatar>

    <Avatar name="Kaiting Chen">
      <hgroup class="h5">
        <p>Operations · Tech</p>
        <h2>Kaiting Chen</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Domino Data Lab
        </li>
        <li class="iconic">
          <MapPin /> Philadelphia, PA
        </li>
      </ul>
    </Avatar>

    <Avatar name="Jonathan Katz">
      <hgroup class="h5">
        <p>Sponsors</p>
        <h2>Jonathan Katz</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Databricks
        </li>
        <li class="iconic">
          <MapPin /> New York, NY
        </li>
      </ul>
    </Avatar>

    <Avatar name="Tristan Partin">
      <hgroup class="h5">
        <p>Venue</p>
        <h2>Tristan Partin</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> AWS
        </li>
        <li class="iconic">
          <MapPin /> Austin, TX
        </li>
      </ul>
    </Avatar>

    <Avatar name="Melanie Plageman">
      <hgroup class="h5">
        <p>Content · Outreach</p>
        <h2>Melanie Plageman</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Microsoft
        </li>
        <li class="iconic">
          <MapPin /> Philadelphia, PA
        </li>
      </ul>
    </Avatar>

    <Avatar name="Gwen Shapira">
      <hgroup class="h5">
        <p>Marketing · Sponsors</p>
        <h2>Gwen Shapira</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Nile
        </li>
        <li class="iconic">
          <MapPin /> Cupertino, CA
        </li>
      </ul>
    </Avatar>

    <Avatar name="Steve Singer">
      <hgroup class="h5">
        <p>Finance · Legal</p>
        <h2>Steve Singer</h2>
      </hgroup>

      <ul class="dedent">
        <li class="iconic">
          <Building2 /> Nav Technologies
        </li>
        <li class="iconic">
          <MapPin /> Toronto, ON
        </li>
      </ul>
    </Avatar>
  </div>
</section>

<section id="program-committee" class="main)">
  <hgroup>
    <p>Program</p>
    <h2>The 2027 program team.</h2>
  </hgroup>

  <p class="lede text">
    These community members review submissions and build the program. A few
    seats are still being filled.
  </p>

  <dl class="grid+14 dedent" style:gap="var(--margin)">
    <div>
      <dt class="h5">Talk committee</dt>
      <dd>Melanie Plageman · Microsoft</dd>
      <dd>Jonathan Katz · Databricks</dd>
      <dd>Jacob Champion · EDB</dd>
      <dd>Masahiko Sawada · AWS</dd>
      <dd>Marco Slot · Snowflake</dd>
    </div>

    <div>
      <dt class="h5">Content solicitation committee</dt>
      <dd>Ashutosh Bapat</dd>
      <dd>Andrey Borodin · Yandex Cloud</dd>
      <dd>Gwen Shapira · Nile</dd>
      <dd>Daniele Varrazzo</dd>
      <dd class="deck">More members to be announced</dd>
    </div>

    <div>
      <dt class="h5">Community Discussion Session Committee</dt>
      <dd>Greg Burd · AWS</dd>
      <dd>Floor Drees · EDB</dd>
      <dd>Robert Haas · Databricks</dd>
      <dd>Corey Huinker · Apple</dd>
      <dd>Tomas Vondra · Microsoft</dd>
    </div>
    <div>
      <dt class="h5">Other content committee</dt>
      <dd>Gwen Shapira · Nile</dd>
      <dd>Andrey Borodin · Yandex Cloud</dd>
      <dd>Cornelia Biacsics · Microsoft</dd>
      <dd class="deck">More members to be announced</dd>
    </div>

    <div>
      <dt class="h5">Postermaster</dt>
      <dd>Andrey Borodin · Yandex Cloud</dd>
    </div>
  </dl>
</section>

<section id="code-of-conduct-committee" class="main)">
  <hgroup>
    <p>Code of Conduct</p>
    <h2>The Code of Conduct committee.</h2>
  </hgroup>

  <p class="lede text">
    These community members receive and respond to reports under the
    <Link href={resolve("/about/code-of-conduct")}>code of conduct</Link>.
  </p>

  <ul class="grid/2@30- grid/3@48- dedent" style:gap="var(--margin)">
    <li>Pavlo Golub · Cybertec</li>
    <li>Stacey Haysler · PGX Inc.</li>
    <li>Masahiko Sawada · AWS</li>
  </ul>
</section>

<section id="volunteers" class="main)">
  <hgroup>
    <p>Volunteers</p>
    <h2>The 2027 volunteer crew.</h2>
  </hgroup>

  <p class="lede text">
    The organizing committee couldn't run the conference without these
    volunteers. They pick up the small tasks that make the event possible.
  </p>

  <ul class="grid/2@30- grid/3@48- dedent" style:gap="var(--margin)">
    <li>Cary Huang</li>
    <li>Shayon Sanyal</li>
    <li>Grant Zhou</li>
  </ul>
</section>

<section id="contact" class="main)">
  <h2>How to reach us.</h2>

  <p class="text">
    We'd love to hear from you with questions, comments, or anything else about
    the conference.
  </p>

  <p class="mono">
    <a href="mailto:contact@pgconf.dev">contact@pgconf.dev</a>
  </p>

  <p class="text">
    Schedule changes, deadlines, and travel notes get posted to
    <Link href={Mastodon.href}>@pgconfdev</Link> on Mastodon as they happen. During
    the conference itself, the registration desk is staffed the whole time the venue
    is open, and is the fastest way to find an organizer.
  </p>
</section>
