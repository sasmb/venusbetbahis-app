import StaticPage from 'components/StaticPage';

export default function ResponsibleGambling() {
  return (
    <StaticPage
      title="Sorumlu Oyun"
      description="Sorumlu bir şekilde bahis oynayın. Türkiye'deki okuyucular için destek ve rehberlik."
    >
      <p>
        Bahis oynamak bir eğlence olmalı, para kazanma yolu değil. Sadece kaybetmeyi göze alabileceğiniz miktarda
        oynayın, kendinize limit koyun ve düzenli aralar verin. 18 yaşından büyük olmanız gerekir.
      </p>
      <h2>Destek almak</h2>
      <p>
        Bahis oynamak size zarar veriyorsa, Türkiye Yeşilay Cemiyeti üzerinden ücretsiz ve gizli destek alabilirsiniz.
        Erken davranın. Destek, sorunlar büyümeden önce en iyi sonucu verir.
      </p>
      <h2>Uyarı işaretleri</h2>
      <p>
        Kaybettiğinizi geri kazanmaya çalışmak, planladığınızdan fazla oynamak veya bahis oynadığınızı gizlemek, bir
        adım geri atıp destek aramanız gereken işaretlerdir.
      </p>
      <h2>Yardım hattı</h2>
      <p>
        Türkiye Yeşilay Cemiyeti YEDAM&apos;a <b>ALO 115</b> hattından veya{' '}
        <a href="https://www.yesilay.org.tr" target="_blank" rel="noreferrer">
          yesilay.org.tr
        </a>{' '}
        adresinden ulaşabilirsiniz. 18 yaş altı bahis yasaktır.
      </p>
    </StaticPage>
  );
}
