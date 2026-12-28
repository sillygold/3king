# 최종 에셋 확인

2026-12-28 작업 환경에서 실행 HTML의 참조와 로컬 모듈을 대조했다. 대상은 실행 파일에 들어가는 135개 소스 및 index.html이다. 파일 단위 기술 검사이며 권리자의 법률 의견은 포함하지 않는다.

|경로 또는 종류|위치와 제작 방식|출처와 라이선스|상업 사용 판단과 후속 조치|
|---|---|---|---|
|js/art51.js, scenery.js, landscape53.js 및 v7/effects.js|장수 SD, 도시·전장, 연출을 도형으로 합성|기존 프로젝트 제작 기록|별도 도입 자료 미발견. 구판 제작권 확인|
|js/v93/view.js, css/v93.css|전선과 인장, 엔딩의 SVG·CSS|이번 작업에서 작성|신규 외부 라이선스 없음. 계약과 배포권 확인|
|js/ui-manager.js, kit.js, v7, CSS|병종·장비·공통 아이콘 및 화면|저장소의 기존 경로·도형·문자|원본 코드와 기기별 글꼴 적용 범위 확인|
|js/audio-manager.js|효과음 및 음악|기존 Web Audio 생성 로직|외부 음원 신규 사용 없음. 구판 제작 경위 확인|
|시스템 글꼴|OS 설치 폰트 참조|폰트 파일 미배포|Unity에 폰트를 포함하려면 새 라이선스 검토|
|data/characters.js, roster.js, ratings.js, history.js, events.js 및 장별 데이터|인명·사건·서사·설명|역사·문학 전승과 창작 혼합. CHARACTER-DATA-SOURCES 참조|현대 번역·각색의 문장과 사실 관계를 구별한다. 구판 문구별 법적 확인 필요|
|js/atlas.js, atlas-ui.js|도시 좌표와 도로·지도|웹 게임의 추상 지도|정밀 지리 자료로 사용하지 않는다. 구판 사용권 점검|
|data/v93/stories.js|60개 사건·10개 이야기|직접 작성한 게임 창작|실제 역사와 구분. 상업 이용 전 프로젝트 약관 확인|
|screenshots|테스트 세계 실행 화면|Chromium 캡처|원본 게임과 기기 폰트 표시를 따른다|

구판 제거 목록의 이미지·서체 파일이 현재 실행 경로에 없는지 확인했다. 상업 출시 전 사용자 소유의 구판 원본, 계정 약관 및 관련 권리 계약을 확인해야 한다. 확인되지 않은 외부 자료가 발견되면 사용을 중지하고 원본 제작물로 교체한다. 테스트용 과거 HTML은 배포 런타임에서 참조하지 않는다.

## 실행 소스별 SHA-256

|파일|SHA-256|
|---|---|
|index.html|af90891cc90e41ce69101ee4b5352d5466d8e60ecd1e2add2101d132271e8e30|
|css/base.css|8ffe82ba58a926a187b659dc7c3aa99a2e4e53e9b5054279d356a37c6960cbc5|
|css/hero.css|8929179d427a40c8a6224306c67d506d4e4633eb2fd93e14c1d1f5ffb88a8b0b|
|css/v7.css|03b585174344e583251fb24104d60e659b119ede8a0ec168b7fee4a58b7f7487|
|css/v8.css|27439a15ced94a59bc5e804bc714ee7317e5a53d7126529bfbaaa437b7b3b5e8|
|css/v9.css|e89acbaa897cd649f9d9ada9f632b0765dadc98dfb1fd9420882bbb287f5991a|
|css/v92.css|787c1ffcd24bd905e2a725c05d5561775862a3ea48541e4cc77246550807a649|
|css/v93.css|7bc2bb1c5e1b6e1e8724ebe4762ce7fdefa5c0573755f3bca365b12596099c2f|
|css/game.css|a97bf0c6dab649ed5a17b5d54ed7a61f8fbcf4ab40ed0443777b775cabdc9010|
|css/responsive.css|aaab4bd3d18be7c98a0d492019a7f08c202962a3a58ea5c25f36adc070b666c9|
|css/v3.css|15fd6d22b659be7aa2f1fec15b3a9fccb868434fc751e55daa3da64b7ef93f8b|
|css/v4.css|90b65dc2f81de929e1113f9852b30b178291ddb4e637004ef494477d4adde285|
|css/v41.css|7cf947696ea1e3155eef31c8993d364313b0d503e9386130bbe2613b9c470974|
|css/v5.css|dbc8ad3d1f8056548a5c9fbd699ae2a9b3a9face4257bc69a44bbc9f1146c0c9|
|css/v51.css|5e617063862330210d166990165a099d5132ed096916e06859a46089abac30b9|
|css/v52.css|d3d67baf9c54693e2c75f36c8a9d837ffe1abe6359d340117ad9cc1d06fe07c0|
|css/v53.css|c8ba7c5868fab34019d9ff4768ffbd3640861fe1978583620345b32c8a60e940|
|css/v54.css|0dda1f164c4f5b562fc25acfb74f9aab44a1c4a70d4eb8d2e9c89a58addb333b|
|css/v55.css|7e33ff7237762fc5bde8588b699a6388756877496039db756608a37822a85874|
|data/eras.js|56bb8f1f3624655e552b5e5ad73e1974cb087db849146672bc9263b7a85ac3c4|
|data/factions.js|5718d217912ec166b6405d0c137b1991bd73f966aa9abf11cabdcac8901e52f8|
|data/characters.js|7315bb750019fc89dd17bbde265ab37652985d61518191e71cdee1170f5bb91f|
|data/events.js|a7a27e4ee83cfad4b81e0dfd770ab30d52021cb1e123179588e095c1f0772b9c|
|data/faction-events.js|ead398e0574263fab4670192d4b6da1d9c033b7cae2e4affa793f886273dcf30|
|data/common.js|464145be9a4e5dec8e5b7411727ce0735f94c1bd5fec25151e40db2e2a1c2876|
|data/history.js|064eebd92db1475455cbbac254d5238afd74af4926688baa464e35f332df5b1c|
|data/origins.js|5df783323754255538cd63edd9ab9814c79276ef3d386f025d62c257656ee607|
|data/special.js|ff31b3540590ee43aa1618e85a180a76c444e5273637bedf994188b86ca31bfc|
|data/imports.js|6fb2e10b5f9d0b66e3665c321e85a7a29eba41e8e9b84d0d960419a016cfc954|
|data/ratings.js|41ca26a61fec355ee87b52033eb2c190fa5199aa787e515ed32aff96fb350ccf|
|data/roster.js|68a4544302ada13a3eda5883903ccc51d6ac68350a96e426340f04b4c9865b86|
|data/growth.js|752dd4ab37b6e37f11bac8757ad7379d5e2a98f6dd9b7b0595bc1f249033d22f|
|data/stories.js|b3c79268576138a625af9e5e6d0054197d2e9b2554c8b4bb6b2c8e2a4be40ced|
|data/surprises.js|af8a1e8e397528f0fc23148454ede73807d6e2261dda16b4b79136199722bb03|
|js/faction-engine.js|c718dba53cb0220a775e15d2e1c0296e42055f837ae43e9d879835489833897e|
|data/ranks.js|7524bd4d94c8acdc9a8afc728777bc1f81f0a3b3fe304990d72e82ab68ce2b96|
|data/jobs.js|7114728db30a503360deb50520d57a7169814f08e09a0d4bf3bc346ed2fb67bd|
|data/endings.js|4c34bdfcc4bf31cf8f71604c74c8d3269582f5e1a5aa188689fe0de4134dab16|
|js/ending-engine.js|8a168ab7c5a46fb0fdcc9549f0b9d4046d0a7baed3428b419560108c216d1097|
|js/participation.js|4c59311529f5832686c8c461409a012eee45e1fb16b124592dac727a102ed6bf|
|js/event-engine.js|97aa2778734eefda6bb385eaf005f6acbbfd7cce3f50c47544cc8a31180a07b9|
|js/people.js|545d7f59c19ba854a77c935627c8e8222de6dc9f3074e03007c496106875afd8|
|js/actions.js|84ca8f95d3414db9849e76b803406633a5f54a646b4b6e2b306f76621a3afb77|
|js/recruit.js|cc91872b42cf5b79f65345a1b7c7cb242e975259b16230ebc3dd95e75ffab5df|
|js/battle.js|40bf5284690fc24820f0b3f2ff55eec456db13b69fcc51717f3e322ae68bd8ce|
|js/game-engine.js|026111ba06cf57de750e7a867baa1e140129ddb21dd4829db956e23be427044f|
|data/quests.js|12331a60d21dd6c237856bae0e4c9c4a3ba55dbc0f2fa7c154f8abb5fb9c17d6|
|js/economy.js|f596c48c2c5b2d613358478e480192a54a1d643108d4a484b380e2ed423d29b4|
|data/quest-branches.js|37ee1c8b2e2e3240fce5813c05eb5d9d860213716818aa9a456c8761422f5d43|
|js/missions.js|98a627136888bbed0c0ade83500d113a7d8485853969eed800262c8c695ff6d1|
|js/war.js|c30cb40e9918e4c597308b6e0575c802ffa1dd409b169e890de4be22076fe663|
|js/adventure.js|b1b666ba4842e842ea6e36b43d66f1ae982ffb10463fad50e79c59bb58630b35|
|js/vocations.js|23094803e0ad9256f26444569fbe8b0add96e90d2baeb373a7313b3543a2d097|
|js/atlas.js|41da47ce1fd5d6e5e8829c74b185c72d03a2fef6e5d8ab65f390ddd870baa285|
|js/finance.js|b1d5340bf50888cd6b989bdb1b9ab3426f1bcffd46cd79dbe2a23f3d86d04c9a|
|js/longplay.js|bf7e7d88991b5a74617f4fc96eb0cdeaf4b534952013260d34ebed246a728530|
|js/life41.js|6505cc811c44359c22c166d72917d2f5e95cbb5993f32b9ee9d0cf6d945c9f76|
|js/realm.js|d9eeabef43e5159a072af139e0975f4ec25c04591bde1c44f480c4b8cd89a88b|
|js/court.js|6fb078d67579c87f0261ceb67670d6c5234314abe43ff519267b910a5697f0e2|
|js/objectives55.js|1811b9e25fc8db76a18c8d55a242e4b10c7184ab66f0246df3d001d4e0d58f31|
|js/front56.js|fe6119a8cfbc6abc2a3e75b9b69482ba96e9520ad9a91f0b9c5a0dcc7d3e9b97|
|js/tactics.js|208172aa5a285a8a764694f51790e269ca90d9f5f3436ae847316c0819f5aabb|
|js/npc51.js|99d53b0427b1cb7302352493e8c208116b795ebeea501591e099a08bec60495d|
|js/art51.js|a001588519542f4d3939559f3f5f0566a6c3ce942cefb969fa93d64dd88af146|
|js/scenery.js|09c359a4f39bdc9adaa2bb786ffd6a30310b99343601c1cd84833d60d41f722a|
|js/formations.js|c1b59685534620fe70d0644e07dcd86e0d8d1f175386dcd7beba0a65a1e84ae4|
|js/north54.js|4a9db62d358bb7b613cad780a4638de750dae8bf8a7a0106205ebe82c17ea722|
|js/time54.js|8d9a0d3e65d89284ec39e87de43341836165efdcb9d1f7304a1450125ef1912f|
|data/sagas54.js|f4aecef63c71f45b4049494e920ed4bb3d2290035b8cec559a27c7608b248db6|
|js/legend54.js|fb280011e10e3983798c5f504ba1fca145f797f6ec486356d690f1fe613dd512|
|js/heroes54.js|d2e44928bec17b31a737c59cfa6b4232e7d4aa94c156b6cdbe53faa892a79a57|
|js/save-manager.js|092550295e5cd09b3fd2d39c3b48e389d4d935d69c15c1898cf1d37c9410baf0|
|js/hero/core.js|3e991750b002fa3c1ca3f8ae3640307832ad4eea69b95e222661838f0d5bb5a1|
|js/hero/battle.js|5647861514bbd261a7236fd60a76ade4bbd86bec4d557045e96700a1d53cbed6|
|js/hero/court.js|8a46626037043586b30de94cc634301eefa71ee676a93873995231d76dd64ad8|
|js/hero/fame.js|373c99de125786cdd2a4b8ff1b80abdc597b022ab9ecb84609eafe5255a999e9|
|js/hero/events.js|2faa9dce9269e04162f3747379e02d4aeff90458ebbcbd6a9cfc4a8cb058518b|
|js/hero/life.js|e541ea3825c5fdb381078d2d7bc0dcbb45f7a0326a633472538117ff9e926da7|
|js/hero/view.js|22db12e8bf8ad96095c45162791c65bd7c62c508985f5aa1e48c697f303cf898|
|js/v7/state.js|41e8632ca731409e1271f8e26ed8be5019868a46ae3c46f891b3ccdcf840f9d9|
|data/v7/troops.js|4972112c14470c3f29dafd4d7344719e8fc73abfc180dac9126e07eb530c7e3d|
|js/v7/legion.js|e4025b9ab4285270ac162b9e77fc65db39b08af3b0ac45298a7ba854953494ea|
|js/v7/field.js|0b8e7a79a70b03a2f80d18debd6051a5a11a0697b80f5531f7fa985fcac4fe0a|
|data/v7/gear.js|b420accfe7209d6ec1cafdf7470e2591ea219dd81c7dd93fc2cd2c8234da5c48|
|js/v7/forge.js|2166f77d7a59a34aae6aeccbdf0f86da4e798081b74bcf2fc21a006b2d9d4084|
|js/v7/effects.js|ab62e78dc6918d6c812f150bc40799d5e5cb73e0cbaa4bf4b52e0f2d16e0a7b6|
|js/v7/tournaments.js|c5ecda2cf02498da4e4fbfa73bc885a8206214b340e5fb8893a8077bc6950c33|
|data/v7/scenes.js|54dacb84978778c715467848f6cde65a04e76cf8244173b070412b87fc3b3ea8|
|data/v7/arcs.js|75dc611e039fe7a922bf21d58f012f4715abb7db2e22588e22a01484449c2f20|
|js/v7/adventures.js|14183a03686aaf3594a10f2bcbab497fe3a5790b4b2d77e52ecce477e5af0010|
|js/v7/ui.js|7d3e65e07e0f63ea8d6195aeab15bd61272aaaf193812013f66922388601ca5a|
|js/v7/workshop.js|98710de2d4e6b0ff67e06442f609e830bb627456842d8ab047e753e6e6594070|
|js/v8/inventory.js|fe0e900f4b04404513fc3fb1f6040a1e77edc595c438c386da3bb1704f0460d7|
|data/v8/people.js|fe15231357a7c6ecab23d42f4441f53d305b64ff9e337ac1185b8e55a0ad08df|
|data/v8/scenes.js|db805ca782c30889950a26a46b0c96d41ce53bfb7c7168d66e5c86c2c99aa1c6|
|data/v8/sagas.js|78ca79d6e53c2c536cea8c003763687e8bdb7751dfa8c207eb949143a7787e32|
|js/v8/bonds.js|c7f2b800dec8f6b3e5446eadd53688382706df5e1234db46745f8a4acbd21da8|
|js/v8/service.js|a2f8c5497c8bcfffdc502075b0bc769ad4662c7ecd6975e11ed3e760b5f33970|
|js/v8/family.js|2ef5399dd36b3b80826c29252ab28606e46c830e2be3af8eced58c3873891ff6|
|js/v8/journal.js|315846bb3cc735610e407e5d3bdebe032780ebcd8bdd4105021fad529c33adf2|
|js/v8/view.js|63ecab46259d3a367695356d3f0b06496487b378442faa4b22b3feefb347a920|
|data/v9/province.js|b098e5cb88f21ea9ed31bf105acad59a01e4ccca4cb6031fe19711212c11d78b|
|data/v9/stories.js|b0b09a8aa79c8bd8be7eb516d0b08abb9a7bf8623928b740ecd3b5870235081f|
|js/v9/authority.js|a44cfd9e20026908beb2cf7d1eecbf43efe6b8362da1122d9bdcf6c6fd920a09|
|js/v9/staff.js|0cebd77c089f1547012a63298b5e1072ab34278985f85e460221117761cd675b|
|js/v9/economy.js|2a7fc0fc068ef62e8130ede3c92c82716185c6f6368f032c3643e8d68867b87a|
|js/v9/army.js|8208ded598f611736f0a3b20db044ed1aa1750445c5e8f76e227e0a7ceafc873|
|js/v9/council.js|77bd1cfa32fa6cfa09c7b1127d5f3b026a1f40437b5673a153ecc7e4c9975d9e|
|js/v9/state.js|a21d9d2f5450250acd0583e3779e50b5bad257baf19097f54df25b9db8671544|
|js/v9/view.js|2952382bc8a22916dd1dac1eba07f72b20b11629aefa20c7e1eb0212ad93bbf6|
|data/v92/rules.js|d6e6b442f0ab6dbe14e9065a89f48397febc86a254c3fa6ff75f6fca698b3b6a|
|js/v92/founding.js|c7b6e8aa59133e54e93e34240bef25b96c3a99f9f49d1bd2cfb3a9b6bbd962be|
|js/v92/government.js|8e763a53d3418de60c3207f1502d20e8376168417d3319b8a4b525cdb0a2f6d8|
|js/v92/diplomacy.js|524ad9446412145d3296240712b9c2ec2a3dc92263522f655779cfaedb5cec87|
|js/v92/campaign.js|49c38c602a424d155779dbbe01b530e05c469978415d2e73ea051c12a0850fcc|
|data/v92/chronicles.js|c2135aa2cf573f859d6755a1b4295224dafefe99997d1e7858d4642815260eeb|
|js/v92/story.js|da5d4d9e230f6651dbd9e14739d0e7865ad96bba9c8ab5ce2d12b4023ebd9f04|
|js/v92/view.js|1e056554bb0c8e8cd476576257ed9a8a013743cbd2516a934aa6a3ee2ddf20d3|
|js/v93/agenda.js|8df676a0f34e56d98866e6191030f12cf46aa11f2643af450f2525273a52e3f1|
|js/v93/fronts.js|94145089f6d685eaa6cf84f698fefbd209a3fbd093e84908bb56a37c39a63118|
|js/v93/throne.js|7ba0b73d1de4a390c2ad155d69554f3356e4909b047393de23329ee8a4b3fb7a|
|js/v93/dynasty.js|dbe5b1baabc143e7cd6aac468aa66d93391516b81ac2d3f1e5d1396bb356cd67|
|data/v93/stories.js|b2f870bdc0455653d023de0374d520025d63138805ba4df74aa120a8c05e5428|
|js/v93/view.js|aefd7624c5ade19d1308228a982aaa9c4dc5412b5c7a50061515a21158c7e0c7|
|js/audio-manager.js|37bfb0280977baecaab938c19975af4add52956a54c79f15fa4347ae612c0e7b|
|js/ui-manager.js|1b0a59fbf624b5c9d9726343a2f736b61e9bb33c965665e1801f1c78d2bd1af1|
|js/panels.js|b9ff7a57ec637dc19ddef584628c89115eca4e5fdf4b5fdbbeafe394180a80fb|
|js/kit.js|c695bc63eec78a9e42f1471f0eae1ddf64ce52f36fa6a5c4117bc94913ee66d5|
|js/hub.js|57bcd2122afc49e3d6288209f94c2958ec8e6fa390ee1d6284632b8b5c66f051|
|js/zoom.js|3b8aa2c8e477953ac82ecc6dd4474e13223f992e42ff9f3226ea4079ffcb599e|
|js/atlas-ui.js|514f4ff596f01cd092388c561c45ed0e087d6bb2b980e385c9d6701c0b49b1d3|
|js/city-ui.js|0dc65abb047424460221185795c1e7448f8b23244dbe73964c6e1c331aadba8d|
|js/landscape53.js|0ef680913eaed69db865bc0e8945f3c55ed8c93b9de903dcac0252655342ad6f|
|js/board-ui.js|7dbc4e8d21bff4a7aca409e1a9bb0f1f2825fc8a574b022dee49b13efb80087a|
|js/hero-ui.js|8f4db1ca70f78a977b18b8d2665eb5a136ce6333e2a3c3ed6dafddcd7549c1bb|
|js/main.js|5bf6c40e6911ef7ef7742b48b684e6543ec87f2c2dcba733c9211f9c6faf4754|
