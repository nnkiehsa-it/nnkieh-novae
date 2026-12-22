import access from './access';
import admin from './admin';
import announcement from './announcement';
import apiError from './apiError';
import auth from './auth';
import categoryAdmin from './categoryAdmin';
import comments from './comments';
import common from './common';
import facility from './facility';
import image from './image';
import issue from './issue';
import markdown from './markdown';
import media from './media';
import notification from './notification';
import rateLimit from './rateLimit';
import request from './request';
import service from './service';
import settings from './settings';
import upload from './upload';
import ui from './ui';

const messages = {
  ...access,
  ...admin,
  ...announcement,
  ...apiError,
  ...auth,
  ...categoryAdmin,
  ...comments,
  ...common,
  ...facility,
  ...image,
  ...issue,
  ...markdown,
  ...media,
  ...notification,
  ...rateLimit,
  ...request,
  ...service,
  ...settings,
  ...upload,
  ...ui,
} as const;

export default messages;
