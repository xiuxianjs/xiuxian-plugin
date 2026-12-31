import { existsSync, readFileSync } from 'node:fs';
import React from 'react';
import { defineConfig } from 'jsxp';
import BlessPlace from '@src/resources/html/BlessPlace';
import Danfang from '@src/resources/html/danfang';
import Danyao from '@src/resources/html/danyao';
import Daoju from '@src/resources/html/daoju';
import Equipment from '@src/resources/html/equipment';
import Forum from '@src/resources/html/forum';
import Gongfa from '@src/resources/html/gongfa';
import Help from '@src/resources/html/help';
import ImmortalGenius from '@src/resources/html/genius';
import Jindi from '@src/resources/html/jindi';
import MoneyCheck from '@src/resources/html/moneyCheck';
import Najie from '@src/resources/html/najie';
import Ningmenghome from '@src/resources/html/ningmenghome';
import Player from '@src/resources/html/User';
import Playercopy from '@src/resources/html/UserBody';
import RankingMoney from '@src/resources/html/ranking_money';
import RankingPower from '@src/resources/html/ranking_power';
import SecretPlace from '@src/resources/html/secret_place';
import Shenbing from '@src/resources/html/shenbing';
import State from '@src/resources/html/state';
import Statemax from '@src/resources/html/statemax';
import Statezhiye from '@src/resources/html/statezhiye';
import Supermarket from '@src/resources/html/supermarket';
import Tianditang from '@src/resources/html/tianditang';
import Tuzhi from '@src/resources/html/tuzhi';
import UpdateRecord from '@src/resources/html/updateRecord';
import User from '@src/resources/html/User';
import Valuables from '@src/resources/html/valuables';
import Wuqi from '@src/resources/html/wuqi';
import Xianchong from '@src/resources/html/xianchong';
import Zongmeng from '@src/resources/html/zongmeng';
import Association from '@src/resources/html/association';
import Adminset from '@src/resources/html/adminset';
import Temp from '@src/resources/html/temp';
import CombatResult from '@src/resources/html/CombatResult';
import Monthcard from '@src/resources/html/monthCard';

// views 中的样本在开发模式下按需生成，首次启动仅展示帮助示例。
const samples: [string, string, React.ElementType][] = [
  ['/monthCard', 'Monthcard', Monthcard],
  ['/combatResult', 'CombatResult', CombatResult],
  ['/temp', 'temp', Temp],
  ['/adminset', 'adminset', Adminset],
  ['/association', 'association', Association],
  ['/BlessPlace', 'BlessPlace', BlessPlace],
  ['/danfang', 'danfang', Danfang],
  ['/danyao', 'danyao', Danyao],
  ['/daoju', 'daoju', Daoju],
  ['/equipment', 'equipment', Equipment],
  ['/forum', 'forum', Forum],
  ['/gongfa', 'gongfa', Gongfa],
  ['/help', 'help', Help],
  ['/immortal_genius', 'immortal_genius', ImmortalGenius],
  ['/jindi', 'jindi', Jindi],
  ['/moneyCheck', 'moneyCheck', MoneyCheck],
  ['/najie', 'najie', Najie],
  ['/ningmenghome', 'ningmenghome', Ningmenghome],
  ['/player', 'player', Player],
  ['/playercopy', 'playercopy', Playercopy],
  ['/ranking_money', 'ranking_money', RankingMoney],
  ['/ranking_power', 'ranking_power', RankingPower],
  ['/secret_place', 'secret_place', SecretPlace],
  ['/shenbing', 'shenbing', Shenbing],
  ['/state', 'state', State],
  ['/statemax', 'statemax', Statemax],
  ['/statezhiye', 'statezhiye', Statezhiye],
  ['/supermarket', 'supermarket', Supermarket],
  ['/tianditang', 'tianditang', Tianditang],
  ['/tuzhi', 'tuzhi', Tuzhi],
  ['/updateRecord', 'updateRecord', UpdateRecord],
  ['/user', 'user', User],
  ['/valuables', 'valuables', Valuables],
  ['/wuqi', 'wuqi', Wuqi],
  ['/xianchong', 'xianchong', Xianchong],
  ['/zongmeng', 'zongmeng', Zongmeng]
];
const routes: Record<string, { component: React.ReactElement }> = {};

for (const [route, name, Component] of samples) {
  const file = new URL(`./views/${name}.json`, import.meta.url);

  if (existsSync(file)) {
    routes[route] = { component: <Component {...JSON.parse(readFileSync(file, 'utf8'))} /> };
  }
}
routes['/help'] ??= {
  component: (
    <Help
      helpData={[{ group: '修仙入门', list: [{ title: '修仙帮助', desc: '查看修仙指令' }] }]}
      page={1}
      pageSize={1}
      total={1}
    />
  )
};

export default defineConfig({ routes });
