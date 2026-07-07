import StaticPage from 'components/StaticPage';

export default function AboutUs() {
  return (
    <StaticPage title="Hakkımızda" description="Biz kimiz ve VenusBetBahis neleri kapsıyor.">
      <p>
        VenusBetBahis, Türkiye&apos;deki okuyuculara hizmet veren bir spor ve bahis içerik yayınıdır. Süper Lig,
        basketbol, voleybol, at yarışı, Formula 1 ve önemli bahis piyasalarını net ve bağımsız analizlerle ele alıyoruz.
      </p>
      <h2>Ne yapıyoruz</h2>
      <p>
        Ekibimiz, gürültü yerine sinyal arayan okuyucular için maç önizlemeleri, bahis rehberleri ve spor haberleri
        üretiyor.
      </p>
      <h2>Editoryal standartlar</h2>
      <p>
        Yayınlanmış bir yayın ilkeleri belgesi ve şeffaf bir inceleme sürecini takip ediyoruz. Ayrıntılar için Yayın
        İlkeleri ve Nasıl İnceliyoruz sayfalarımıza bakın.
      </p>
    </StaticPage>
  );
}
