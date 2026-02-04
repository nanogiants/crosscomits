import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { Readable } from 'stream';

import { CollectionService } from '../collection/collection.service';
import { Post } from '../post/entities/post.entity';
import { PostService } from '../post/post.service';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

@Injectable()
export class SeederService {
  constructor(
    private readonly userService: UserService,
    private readonly collectionService: CollectionService,
    private readonly postService: PostService,
  ) {}

  async seed() {
    const users = await this.userService.findAll();
    if (users.length !== 0) {
      return;
    }

    const createdUser = await this.addInitialUser();
    await this.addCollections(createdUser);
  }

  async addInitialUser() {
    const user = await this.userService.create({
      email: 'testmediator@crosscom-its.com',
      password: 'Test1234!',
      firstname: 'Daniela',
      lastname: 'Thomas',
      roles: ['admin', 'mediator', 'moderator'],
    });

    const updatedUser = await this.userService.update(
      user.id,
      {
        email: 'testmediator@crosscom-its.com',
        firstname: 'Daniela',
        lastname: 'Thomas',
        emailPublic: true,
        description:
          'Ich bin Daniela Thomas, eine Mediatorin im Projekt CrossComITS. Ich freue mich, dass Sie hier sind und hoffe, dass Sie viel Neues lernen können. Ich bin hier, um Sie zu unterstützen und Ihnen zu helfen, die Inhalte zu verstehen. Wenn Sie Fragen haben, zögern Sie nicht, mich zu kontaktieren. Ich bin hier, um Ihnen zu helfen und Ihre Erfahrungen zu verbessern.',
        phone: '123456789',
        job: 'Wissenschaftliche Mitarbeiterin',
      },
      {
        imagefile: undefined,
      },
    );

    return updatedUser;
  }

  async addCollections(user: User) {
    const collection1 = await this.addCollection1(user);
    const postsForCollection1 = await this.addPostsForCollection1(user);
    for (const post of postsForCollection1) {
      await this.collectionService.addPostToCollection(user, collection1.id, post.id);
    }

    const collection2 = await this.addCollection2(user);
    const postsForCollection2 = await this.addPostsForCollection2(user);
    for (const post of postsForCollection2) {
      await this.collectionService.addPostToCollection(user, collection2.id, post.id);
    }

    const collection3 = await this.addCollection3(user);
    const postsForCollection3 = await this.addPostsForCollection3(user);
    for (const post of postsForCollection3) {
      await this.collectionService.addPostToCollection(user, collection3.id, post.id);
    }

    const collection4 = await this.addCollection4(user);
    const postsForCollection4 = await this.addPostsForCollection4(user);
    for (const post of postsForCollection4) {
      await this.collectionService.addPostToCollection(user, collection4.id, post.id);
    }

    const collection5 = await this.addCollection5(user);
    const postsForCollection5 = await this.addPostsForCollection5(user);
    for (const post of postsForCollection5) {
      await this.collectionService.addPostToCollection(user, collection5.id, post.id);
    }

    const collection6 = await this.addCollection6(user);
    const postsForCollection6 = await this.addPostsForCollection6();
    for (const post of postsForCollection6) {
      await this.collectionService.addPostToCollection(user, collection6.id, post.id);
    }
  }

  async addCollection1(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 1',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Nach jedem Workshop-Tag erhalten Sie eine kleine Aufgabe und Reflexionsfragen, um das Gelernte zu vertiefen. Beim nächsten Workshop-Termin besprechen wir dann gemeinsam Ihre Erfahrungen und Erkenntnisse.

Dieser erste Workshop-Tag dient dem gegenseitigen Kennenlernen und dem ins Gespräch kommen über das was wir unter „Sicher, souverän im Netz“ verstehen.

Ebenfalls wird das Thema Phishing besprochen. Hierzu gibt es einen einen kurzen Impuls und dann eine Übung in Kleingruppen zum erkennen von Phishing-Mails.`,
        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 127);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 12);
    return updated;
  }

  async addPostsForCollection1(user: User) {
    const post1 = await this.postService.createPost(
      user,
      {
        title: 'Padlet',
        subheader: 'In diesem Padlet haben wir gemeinsam gesammelt, was für uns „Sicher und souverän im Netz“ bedeutet.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: {
              prefix: 'Link zum Material: ',
              link: 'https://padlet.com/DaniThomas/was-bedeute-f-r-sie-sicher-und-souver-n-im-netz-w7t0u9mfkxyi6prt',
            },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post2 = await this.postService.createPost(
      user,
      {
        title: 'Phishing (Präsentation)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zur Präsentation: ', link: 'https://app.lumi.education/run/Zh5xoX' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post3 = await this.postService.createPost(
      user,
      {
        title: 'Phishing (Lektion)',
        subheader:
          'In dieser Lektion sind noch mal die wichtigsten Punkte zum Thema Phishing zusammengefasst. In der Lektion finden Sie auch einen Link der Sie zur Übung Phishing erkennen von Securo weiterleitet.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Material: ', link: 'https://app.lumi.education/run/afFHm1' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post4 = await this.postService.createPost(
      user,
      {
        title: 'Übungen',
        subheader:
          'Bitte klicken oder tippen Sie jeweils auf die Stellen in der Mail die Ihnen verdächtig vorkommen. Es wird ein Häkchen gezeigt, wenn die Auswahl korrekt ist und ein Kreuzchen wenn die Auswahl falsch ist. Sobald Sie die erste Auswahl getroffen haben, erscheint ein grüner Balken am unteren Bildrand, der Ihre Fortschritt darstellt.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post5 = await this.postService.createPost(
      user,
      {
        title: 'Aufgabe für Zuhause',
        subheader: `Bitte sprechen Sie mit einer Person Ihrer Wahl über das Thema Phishing. Erklären Sie der Person was Ihnen in Erinnerung geblieben ist. Hierzu können Sie die Präsentation aus dem Workshop, die Lektion oder das Video von secuso (Material für zu Hause 1) benutzen. Bitte  üben Sie das Erkennen von Phishing-Mails an einem Beispiel, dass Sie auf der Website von secuso (Material für zu Hause Nr. 2) finden.`,
        downloadable: false,

        tags: [],
        type: 'article',
        content: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    return await Promise.all(
      [post1, post2, post3, post4, post5].map(async p => {
        await this.postService.requestPublish(p.id, user);
        return this.postService.approvePost(p.id);
      }),
    );
  }

  async addCollection2(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 2',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Am zweiten Workshop-Tag möchte ich Ihnen zuerst die Möglichkeit geben über Ihre Erfahrungen im Zusammenhang mit der kleinen Hausaufgabe vom 14.10.2024 zu sprechen.

Hierzu werden Sie sich zunächst in Kleingruppen austauschen und dann sammeln wir Ihre wichtigsten Erkenntnisse in der Großgruppe.

Im Anschluss daran werden wir uns mit den Themen Datensicherheit und Datenschutz beschäftigen.`,
        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 98);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 6);
    return updated;
  }

  async addPostsForCollection2(user: User) {
    const post1 = await this.postService.createPost(
      user,
      {
        title: 'Datenschutz, Datensicherheit und Cookies (Präsentation)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: {
              prefix: 'Link zur Präsentation: ',
              link: 'https://app.lumi.education/run/2izE8o',
            },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post2 = await this.postService.createPost(
      user,
      {
        title: 'Datenschutz, Datensicherheit und Cookies (Lektion)',
        subheader:
          'In dieser Lektion geht es um die Begriffe Datenschutz und Datensicherheit. Die Begriffe werden durch Beispiele erklärt.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Material: ', link: 'https://app.lumi.education/run/N5Bi9l' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post3 = await this.postService.createPost(
      user,
      {
        title: 'Pferderennen (Quiz-Wiederholung)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Quiz: ', link: 'https://learningapps.org/watch?v=pym7f131a24' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post4 = await this.postService.createPost(
      user,
      {
        title: 'Aufgabe für Zuhause',
        subheader: `Bitte sprechen Sie mit einer Person Ihrer Wahl über die Themen Datenschutz und Datensicherheit. Erklären Sie der Person was Ihnen in Erinnerung geblieben ist und beantworten Sie gemeinsam die Fragen am Ende der Lektion.`,
        downloadable: false,

        tags: [],
        type: 'article',
        content: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    return await Promise.all(
      [post1, post2, post3, post4].map(async p => {
        await this.postService.requestPublish(p.id, user);
        return this.postService.approvePost(p.id);
      }),
    );
  }

  async addCollection3(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 3',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Am dritten Workshop-Tag tauschen wir uns zuerst wieder über Ihre Erfahrungen im Zusammenhang mit der Hausaufgabe aus.

Hierzu werden Sie zunächst in Kleingruppen sprechen und dann sammeln wir Ihre wichtigsten Erkenntnisse in der Großgruppe.

Im Anschluss daran werden wir uns mit dem Thema App-Berechtigungen beschäftigen.`,

        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 87);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 24);
    return updated;
  }

  async addPostsForCollection3(user: User) {
    const post1 = await this.postService.createPost(
      user,
      {
        title: 'App-Berechtigungen (Präsentation)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: {
              prefix: 'Link zur Präsentation: ',
              link: 'https://app.lumi.education/run/ubjM4_',
            },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post2 = await this.postService.createPost(
      user,
      {
        title: 'Aufgabe für Zuhause',
        subheader: `Bitte sprechen Sie entweder mit einer Person Ihrer Wahl über das Thema App-Berechtigungen (1), oder prüfen Sie in Ihrem Smartphone drei Apps die Sie häufig benutzen (2).`,
        downloadable: false,

        tags: [],
        content: [],
        type: 'article',
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    return await Promise.all(
      [post1, post2].map(async p => {
        await this.postService.requestPublish(p.id, user);
        return this.postService.approvePost(p.id);
      }),
    );
  }

  async addCollection4(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 4',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Am vierten Workshop-Tag sprechen wir zu Beginn wieder über Ihre Erfahrungen in Bezug auf das Weitergeben der Inhalte an Dritte. 

Im Anschluss erhalten Sie Informationen zum Thema Passwortmanager und natürlich üben wir das Besprochene auch wieder.`,
        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 76);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 13);
    return updated;
  }

  async addPostsForCollection4(user: User) {
    const post1 = await this.postService.createPost(
      user,
      {
        title: 'Passwortmanager (Präsentation)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: {
              prefix: 'Link zur Präsentation: ',
              link: 'TBD',
            },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post2 = await this.postService.createPost(
      user,
      {
        title: 'Passwortsicherheit (Hypermedia Novel)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: {
              prefix: 'Link zur Hypermedia Novel: ',
              link: 'https://kaul.inf.h-brs.de/hymn/v6/?ccm-hymn_collection=novel-passwortsicherheit&ccm-ccm-tree-passwortsicherheit=id-f382bc819f6048919f54f6d4809afefe',
            },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post3 = await this.postService.createPost(
      user,
      {
        title: 'Cybersecurity (Spiel)',
        subheader: '',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Spiel: ', link: 'TBD' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post4 = await this.postService.createPost(
      user,
      {
        title: 'Aufgabe für Zuhause',
        subheader: ``,
        downloadable: false,
        tags: [],
        type: 'article',
        content: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    const post5 = await this.postService.createPost(
      user,
      {
        title: 'Selbstlernakademie SecAware.nrw',
        subheader:
          'SecAware.nrw ist ein Online-Selbstlernangebot zum Thema Cyber- und Informationssicherheit für die Hochschulen in Nordrhein-Westfalen. Dieses Lernangebot sensibilisiert die Nutzenden und schafft bzw. stärkt die entsprechenden IT-Kompetenzen im Kontext Cyberattacken.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Material: ', link: 'https://secaware.nrw/selbstlernakademie/' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    return await Promise.all(
      [post1, post2, post3, post4, post5].map(async p => {
        await this.postService.requestPublish(p.id, user);
        return this.postService.approvePost(p.id);
      }),
    );
  }

  async addCollection5(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 5',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Am fünften Workshop-Tag teilen Sie Ihre Erfahrungen zum Thema Passwortmanager.

Im Anschluss erfahren Sie etwas über weitere Maßnahmen zum Schutz Ihrer Passwörter.`,
        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 65);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 65);
    return updated;
  }

  async addPostsForCollection5(user: User) {
    const post1 = await this.postService.createPost(
      user,
      {
        title: 'Zwei-Faktor-Authentisierung (Lektion)',
        subheader:
          'In dieser Lektion wird das Konzept der Zwei-Faktor-Authentisierung erläutert. Es wird gezeigt, wie es funktioniert und welche Vorteile es für die Sicherheit bietet.',
        downloadable: false,

        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Material: ', link: 'https://app.lumi.education/run/AaroJk' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const post2 = await this.postService.createPost(
      user,
      {
        title: 'Aufgabe für Zuhause',
        subheader: ``,
        downloadable: false,
        tags: [],
        type: 'article',
        content: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );

    const post3 = await this.postService.createPost(
      user,
      {
        title: 'Selbstlernakademie SecAware.nrw',
        subheader:
          'SecAware.nrw ist ein Online-Selbstlernangebot zum Thema Cyber- und Informationssicherheit für die Hochschulen in Nordrhein-Westfalen. Dieses Lernangebot sensibilisiert die Nutzenden und schafft bzw. stärkt die entsprechenden IT-Kompetenzen im Kontext Cyberattacken.',
        downloadable: false,
        tags: [],
        type: 'article',
        content: [
          {
            type: 'link',
            value: { prefix: 'Link zum Material: ', link: 'https://secaware.nrw/selbstlernakademie/' },
          },
        ],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    return await Promise.all(
      [post1, post2, post3].map(async p => {
        await this.postService.requestPublish(p.id, user);
        return this.postService.approvePost(p.id);
      }),
    );
  }

  async addCollection6(user: User) {
    const collection = await this.collectionService.createCollection(
      user,
      {
        title: 'Sicher, souverän im Netz Tag 6',
        subheader: `In diesem Workshop beschäftigen wir uns mit dem Thema IT-Sicherheit. 

Ziel ist es, das eigene Wissen zu erweitern und dieses mit anderen zu teilen. Es geht dabei weniger darum, einen eigenen Workshop zu erstellen, sondern darum, sich mit den Teilnehmenden über verschiedene Aspekte der IT-Sicherheit auszutauschen und voneinander zu lernen.

Natürlich beginnen wir wieder mit einer kleinen Reflexionsrunde. Im Anschluss daran möchte ich gerne noch mal auf das schauen was wir im Workshop bearbeitet haben und Ihnen die Möglichkeit geben offene Fragen zu stellen und zu klären. 

Ebenfalls schauen wir uns an, was Sie im Hinblick auf Ihre Mittler*innen-Rolle gesammelt haben. `,
        downloadable: false,
        tags: [],
        postIds: [],
      },
      {
        imagefile: await createMulterFileFromImageUrl(faker.image.url()),
      },
    );
    const published = await this.collectionService.publishCollection(collection.id, user);
    await this.collectionService.updateCollectionSeenCountBy(published.id, 54);
    const updated = await this.collectionService.updateCollectionUpvotesBy(published.id, 2);
    return updated;
  }

  async addPostsForCollection6(): Promise<Post[]> {
    return [];
  }
}

const createMulterFileFromImageUrl = async (url: string): Promise<Express.Multer.File> => {
  const response = await axios.get(url, { responseType: 'arraybuffer' });
  const buffer = Buffer.from(response.data, 'binary');
  const file: Express.Multer.File = {
    fieldname: 'image',
    originalname: 'image.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    buffer,
    size: buffer.length,
    stream: new Readable(),
    destination: '',
    filename: '',
    path: '',
  };
  return file;
};
