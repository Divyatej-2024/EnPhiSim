const mockClient = { auth: { getSession: jest.fn(), signInAnonymously: jest.fn(), getUser: jest.fn() }, from: jest.fn() };
jest.mock('@supabase/supabase-js', () => ({createClient: () => mockClient}));
const uid = '00000000-0000-4000-8000-000000000001';
const resolved = data => Promise.resolve({data,error:null});
let cloud;
beforeAll(() => {
  process.env.REACT_APP_SUPABASE_URL = 'https://test.supabase.co';
  process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
  cloud = require('./store');
});
afterAll(() => {
  delete process.env.REACT_APP_SUPABASE_URL;
  delete process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
});
beforeEach(() => jest.clearAllMocks());
test('connect uses anonymous auth with CAPTCHA, verifies user and reads scoped results', async () => {
  mockClient.auth.getSession.mockResolvedValue({data:{session:null},error:null});
  mockClient.auth.signInAnonymously.mockResolvedValue({data:{session:{}},error:null});
  mockClient.auth.getUser.mockResolvedValue({data:{user:{id:uid}},error:null});
  const last = jest.fn(() => resolved([{lesson_id:1,answer_index:0}]));
  const first = jest.fn(() => ({eq:last}));
  const select = jest.fn(() => ({eq:first}));
  mockClient.from.mockReturnValue({select});
  await expect(cloud.openCloud('captcha-token')).resolves.toEqual({userId:uid,answers:{1:0}});
  expect(mockClient.auth.signInAnonymously).toHaveBeenCalledWith({options:{captchaToken:'captcha-token'}});
  expect(mockClient.auth.getUser).toHaveBeenCalled();
  expect(mockClient.from).toHaveBeenCalledWith('enphisim_training_progress');
  expect(first).toHaveBeenCalledWith('user_id',uid);
  expect(last).toHaveBeenCalledWith('course_version',1);
});
test('cloud storage upserts only selected answer and scope, reports API errors', async () => {
  const single = jest.fn(() => resolved({lesson_id:2,answer_index:1}));
  const upsert = jest.fn(() => ({select:()=>({single})}));
  mockClient.from.mockReturnValue({upsert});
  await expect(cloud.saveCloud(uid,2,1)).resolves.toEqual({lesson_id:2,answer_index:1});
  expect(upsert).toHaveBeenCalledWith({user_id:uid,course_version:1,lesson_id:2,answer_index:1},{onConflict:'user_id,course_version,lesson_id'});
  single.mockResolvedValue({error:new Error('test failure')});
  await expect(cloud.saveCloud(uid,2,1)).rejects.toThrow('test failure');
});
